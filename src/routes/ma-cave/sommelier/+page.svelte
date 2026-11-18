<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import { parseReply, type ChatEvent, type ChatMessage } from '#lib/sommelier.js';

	const MAX_USER_CHARS = 2000;
	const SUGGESTIONS = [
		'Que boire ce soir avec un gigot d’agneau ?',
		'Quelle bouteille devrais-je ouvrir sans trop attendre ?',
		'Un blanc pour un apéritif entre amis ?'
	];

	let { data } = $props();

	let messages = $state<ChatMessage[]>([]);
	let draft = $state('');
	let streaming = $state(false);
	let errorMessage = $state('');
	let notice = $state('');
	let bottom = $state<HTMLElement>();
	let controller: AbortController | undefined;

	let labels = $derived(new Map(data.vins.map((vin) => [vin.id, vin.label])));

	onDestroy(() => controller?.abort());

	const scrollToBottom = async () => {
		await tick();
		bottom?.scrollIntoView({ block: 'nearest' });
	};

	/** Retire le dernier échange et remet la question dans le champ de saisie. */
	const restoreLastQuestion = () => {
		const question = messages.at(-2)?.content ?? '';
		messages = messages.slice(0, -2);
		draft = question;
	};

	const responseError = async (response: Response) => {
		const body = await response.json().catch(() => null);
		return body?.message ?? "Le sommelier n'a pas pu répondre. Réessaie dans un instant.";
	};

	const send = async (text: string) => {
		const content = text.trim();
		if (!content || streaming) return;

		errorMessage = '';
		notice = '';
		draft = '';
		messages.push({ role: 'user', content });
		const history = $state.snapshot(messages);
		messages.push({ role: 'assistant', content: '' });
		const reply = messages[messages.length - 1];

		streaming = true;
		controller = new AbortController();
		let failure = '';
		let status = '';
		scrollToBottom();

		try {
			const response = await fetch('/ma-cave/sommelier/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({ messages: history }),
				signal: controller.signal
			});
			if (!response.ok || !response.body) {
				failure = await responseError(response);
			} else {
				const lines = response.body.pipeThrough(new TextDecoderStream()).getReader();
				let buffer = '';
				while (true) {
					const { done, value } = await lines.read();
					if (done) break;
					buffer += value;
					const events = buffer.split('\n');
					buffer = events.pop() ?? '';
					for (const line of events) {
						if (!line) continue;
						const event: ChatEvent = JSON.parse(line);
						if (event.type === 'text') {
							reply.content += event.text;
							scrollToBottom();
						} else if (event.type === 'error') {
							failure = event.message;
						} else {
							status = event.status;
						}
					}
				}
				if (!failure && !status) failure = 'La réponse a été interrompue.';
			}
		} catch (err) {
			if (!(err instanceof DOMException && err.name === 'AbortError')) {
				failure = 'Impossible de joindre le sommelier. Vérifie ta connexion.';
			}
		}

		if (!reply.content.trim()) {
			// Une réponse vide ne peut pas être renvoyée dans l'historique.
			restoreLastQuestion();
			errorMessage = failure || (status === 'complete' ? 'Le sommelier n’a rien répondu.' : '');
		} else {
			errorMessage = failure;
			if (status === 'truncated') notice = 'La réponse a été coupée car elle était trop longue.';
		}

		streaming = false;
		controller = undefined;
		scrollToBottom();
	};

	const onSubmit = (event: SubmitEvent) => {
		event.preventDefault();
		send(draft);
	};

	const onKeydown = (event: KeyboardEvent) => {
		if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			send(draft);
		}
	};
</script>

<svelte:head>
	<title>Sommelier – Ma Cave</title>
</svelte:head>

<div class="w-full max-w-5xl mx-auto px-4 pb-6 flex gap-6 items-start">
	<img
		src="/xaviere.webp"
		alt="Xavière, la sommelière"
		class="hidden md:block w-60 shrink-0 sticky top-4 rounded-box shadow-md aspect-2/3 object-cover"
	/>
	<div class="grow min-w-0 flex flex-col gap-4">
		<h1 class="text-2xl font-semibold">Sommelier</h1>

		{#if data.vins.length === 0}
			<div class="alert">
				<span>
					Ta cave est vide pour l’instant.
					<a class="link" href="/ma-cave/vin/new">Ajoute un vin</a> pour que le sommelier puisse te conseiller.
				</span>
			</div>
		{:else}
			{#if messages.length === 0}
				<p>
					Dis-moi ce que tu prépares, et je te propose la bonne bouteille parmi tes {data.vins
						.length}
					{data.vins.length > 1 ? 'vins' : 'vin'} en stock.
				</p>
				<div class="flex flex-wrap gap-2">
					{#each SUGGESTIONS as suggestion (suggestion)}
						<button
							type="button"
							class="btn btn-sm btn-outline h-auto py-1 font-normal text-left"
							onclick={() => send(suggestion)}
						>
							{suggestion}
						</button>
					{/each}
				</div>
			{/if}

			<div aria-live="polite">
				{#each messages as message, index (index)}
					<div class="chat {message.role === 'user' ? 'chat-end' : 'chat-start'}">
						<div
							class="chat-bubble whitespace-pre-wrap wrap-break-word {message.role === 'user'
								? 'chat-bubble-primary'
								: ''}"
						>
							{#if message.role === 'user'}
								{message.content}
							{:else if message.content}
								{#each parseReply(message.content, labels) as segment, segmentIndex (segmentIndex)}
									{#if segment.type === 'text'}
										{segment.text}
									{:else if segment.type === 'vin'}
										<a class="link font-semibold" href="/ma-cave/vin/{segment.id}"
											>{segment.label}</a
										>
									{:else}
										<em>(vin introuvable dans ta cave)</em>
									{/if}
								{/each}
							{:else}
								<span class="loading loading-dots loading-sm" aria-label="Réflexion en cours"
								></span>
							{/if}
						</div>
					</div>
				{/each}
			</div>

			{#if notice}
				<div class="alert alert-warning" role="status"><span>{notice}</span></div>
			{/if}
			{#if errorMessage}
				<div class="alert alert-error" role="alert"><span>{errorMessage}</span></div>
			{/if}

			<form class="flex items-end gap-2" onsubmit={onSubmit}>
				<textarea
					class="textarea textarea-bordered grow"
					rows="2"
					maxlength={MAX_USER_CHARS}
					placeholder="Que mangez-vous ? Quelle est l'occasion ?"
					aria-label="Votre message"
					bind:value={draft}
					onkeydown={onKeydown}></textarea>
				{#if streaming}
					<button
						type="button"
						class="btn btn-square"
						aria-label="Arrêter"
						onclick={() => controller?.abort()}
					>
						<i class="fa-solid fa-stop"></i>
					</button>
				{:else}
					<button
						type="submit"
						class="btn btn-primary btn-square"
						aria-label="Envoyer"
						disabled={!draft.trim()}
					>
						<i class="fa-solid fa-paper-plane"></i>
					</button>
				{/if}
			</form>
			<div bind:this={bottom}></div>
		{/if}
	</div>
</div>
