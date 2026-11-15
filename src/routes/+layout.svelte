<script lang="ts">
	import Waiting from '#lib/components/Waiting.svelte';
	import '../app.css';
	import '@fortawesome/fontawesome-free/css/all.min.css';
	import { showWaiting, hideWaiting } from '#lib/stores/waiting.js';
	import { search } from '#lib/stores/search.svelte.js';
	import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { applyStoredTheme } from '#lib/stores/theme.js';
	import { onMount } from 'svelte';

	let { children, data } = $props();

	onMount(() => {
		applyStoredTheme();
	});

	// Le tiroir de la fiche vin est une navigation « shallow » : pas de chargement à afficher.
	beforeNavigate(({ willUnload, to }) => {
		if (!willUnload && to?.url.pathname !== page.url.pathname) showWaiting();
	});
	afterNavigate(() => {
		hideWaiting();
	});

	// Taper une recherche depuis une autre page ramène à la cave, où la grille se filtre.
	const onSearch = () => {
		if (page.url.pathname !== '/ma-cave') goto('/ma-cave', { reset: false });
	};
</script>

<Waiting />
<svelte:head>
	<title>Ma Cave</title>
	<link rel="icon" type="image/svg+xml" href="/wine-bottle-solid-full.svg" />
</svelte:head>
<div class="min-h-screen flex flex-col bg-base-200">
	<header class="bg-base-100 border-b border-base-300 sticky top-0 z-30">
		<nav class="navbar max-w-7xl mx-auto gap-2 px-3 sm:px-6">
			<a href="/ma-cave" class="btn btn-ghost px-2 text-xl font-semibold" aria-label="Ma cave">
				<i class="fa-solid fa-wine-glass"></i>
				<span class="hidden sm:inline">Ma cave</span>
			</a>
			<form class="flex-1 flex justify-center" role="search" onsubmit={(e) => e.preventDefault()}>
				<label class="input rounded-full w-full max-w-md">
					<i class="fa-solid fa-magnifying-glass opacity-60"></i>
					<input
						type="search"
						class="grow"
						placeholder="Domaine, cuvée, appellation…"
						aria-label="Rechercher dans la cave"
						bind:value={search.query}
						oninput={onSearch}
					/>
				</label>
			</form>
			<div class="flex items-center gap-1">
				{#if data.canUseSommelier}
					<a
						href="/ma-cave/sommelier"
						class="btn btn-ghost btn-circle tooltip tooltip-bottom hidden sm:inline-flex"
						data-tip="Sommelier"
						aria-label="Sommelier"
					>
						<i class="fa-regular fa-comment-dots text-lg"></i>
					</a>
				{/if}
				<a
					href="/ma-cave/vin/new"
					class="btn btn-primary btn-circle tooltip tooltip-bottom"
					data-tip="Ajouter un vin"
					aria-label="Ajouter un vin"
				>
					<i class="fa-solid fa-plus text-lg"></i>
				</a>
				<div class="dropdown dropdown-end">
					<div tabindex="0" role="button" class="btn btn-ghost btn-circle" aria-label="Compte">
						<i class="fa-regular fa-user text-lg"></i>
					</div>
					<ul
						class="menu dropdown-content mt-3 z-40 p-2 shadow-lg bg-base-100 rounded-box w-52 border border-base-300"
					>
						<li>
							<a href="/ma-cave/domaine"><i class="fa-solid fa-house-chimney"></i>Domaines</a>
						</li>
						{#if data.canUseSommelier}
							<li class="sm:hidden">
								<a href="/ma-cave/sommelier"><i class="fa-regular fa-comment-dots"></i>Sommelier</a>
							</li>
						{/if}
						<li><a href="/settings"><i class="fa-solid fa-gear"></i>Réglages</a></li>
						<li>
							<form method="POST" action="/logout" data-sveltekit-reload class="p-0">
								<button type="submit" class="w-full text-left flex items-center gap-2 px-3 py-1.5">
									<i class="fa-solid fa-arrow-right-from-bracket"></i>Déconnexion
								</button>
							</form>
						</li>
					</ul>
				</div>
			</div>
		</nav>
	</header>

	<main class="w-full max-w-7xl mx-auto flex-1 flex flex-col">
		{@render children?.()}
	</main>
</div>
