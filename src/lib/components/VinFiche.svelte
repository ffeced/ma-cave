<script lang="ts">
	import { enhance } from '$app/forms';
	import { couleurDot, stock, type VinWithRelations } from '#lib/model/vin.js';

	type Props = {
		vin: VinWithRelations;
		/** Affiché dans le tiroir : bouton de fermeture. */
		onclose?: () => void;
	};

	let { vin, onclose }: Props = $props();
	let total = $derived(stock(vin));
	let pending = $state<number | null>(null);
</script>

<article class="flex flex-col h-full">
	<div class="flex-1 overflow-y-auto p-5 sm:p-6 flex flex-col gap-5">
		{#if onclose}
			<div class="flex justify-end -mb-3">
				<button
					type="button"
					class="btn btn-ghost btn-sm btn-circle"
					aria-label="Fermer"
					onclick={onclose}
				>
					<i class="fa-solid fa-xmark text-lg"></i>
				</button>
			</div>
		{/if}

		<header class="flex gap-4">
			<figure
				class="w-24 sm:w-28 aspect-[3/4] shrink-0 rounded-box bg-white border border-base-300 overflow-hidden"
			>
				<img
					src={vin.imgUrl ?? '/vin.png'}
					alt="Étiquette"
					class="w-full h-full object-contain {vin.imgUrl ? '' : 'opacity-60 p-3'}"
				/>
			</figure>
			<div class="flex flex-col gap-1.5 min-w-0">
				<a
					href="/ma-cave/domaine/{vin.domaine.id}"
					class="link link-hover text-xs uppercase tracking-wider font-semibold opacity-70"
				>
					{vin.domaine.nom}
				</a>
				<h2 class="text-2xl font-semibold leading-tight">{vin.cuvee}</h2>
				{#if vin.caracteristiques.length}
					<div class="flex flex-wrap gap-1">
						{#each vin.caracteristiques as caracteristique (caracteristique.id)}
							<span class="badge badge-sm badge-soft badge-primary">{caracteristique.nom}</span>
						{/each}
					</div>
				{/if}
			</div>
		</header>

		<dl class="grid grid-cols-2 gap-2 text-sm">
			<div class="bg-base-200 rounded-box px-3 py-2">
				<dt class="text-xs uppercase tracking-wide opacity-60">Appellation</dt>
				<dd>{vin.appelation?.nom ?? '—'}</dd>
			</div>
			<div class="bg-base-200 rounded-box px-3 py-2">
				<dt class="text-xs uppercase tracking-wide opacity-60">Vignoble</dt>
				<dd>{vin.vignoble?.nom ?? '—'}</dd>
			</div>
			<div class="bg-base-200 rounded-box px-3 py-2">
				<dt class="text-xs uppercase tracking-wide opacity-60">Couleur</dt>
				<dd class="flex items-center gap-1.5">
					<span class="size-2 rounded-full {couleurDot(vin.couleur)}"></span>{vin.couleur}
				</dd>
			</div>
			<div class="bg-base-200 rounded-box px-3 py-2">
				<dt class="text-xs uppercase tracking-wide opacity-60">En cave</dt>
				<dd class="tabular-nums">{total} bouteille{total > 1 ? 's' : ''}</dd>
			</div>
		</dl>

		<section>
			<h3 class="text-xs uppercase tracking-wide font-semibold opacity-60 mb-1">Millésimes</h3>
			<ul>
				{#each vin.bouteilles as bouteille (bouteille.id)}
					<li class="flex items-center gap-3 py-2 border-b border-base-300">
						<a
							href="/ma-cave/vin/{vin.id}/bouteille/{bouteille.id}"
							class="flex-1 min-w-0 link link-hover"
							title="Modifier ce millésime"
						>
							<span class="font-semibold tabular-nums">{bouteille.millesime}</span>
							<span class="opacity-60 text-sm">{bouteille.volume ?? ''}</span>
						</a>
						<span class="badge tabular-nums {bouteille.quantite ? '' : 'badge-ghost opacity-60'}">
							×{bouteille.quantite}
						</span>
						<form
							method="POST"
							action="/ma-cave/vin/{vin.id}?/boire"
							{@attach enhance(() => {
								pending = bouteille.id;
								return async ({ update }) => {
									await update({ reset: false, navigate: false });
									pending = null;
								};
							})}
						>
							<input type="hidden" name="bouteilleId" value={bouteille.id} />
							<button
								class="btn btn-sm btn-primary btn-soft"
								disabled={bouteille.quantite === 0 || pending === bouteille.id}
								aria-label="Boire une bouteille de {bouteille.millesime}"
							>
								{#if pending === bouteille.id}
									<span class="loading loading-spinner loading-xs"></span>
								{:else}
									<i class="fa-solid fa-wine-glass"></i>
								{/if}
								Boire
							</button>
						</form>
					</li>
				{:else}
					<li class="py-2 opacity-60">Aucune bouteille enregistrée.</li>
				{/each}
			</ul>
		</section>

		{#if vin.commentaire}
			<p class="italic opacity-80 whitespace-pre-line">« {vin.commentaire} »</p>
		{/if}
	</div>

	<footer class="p-4 sm:px-6 border-t border-base-300 flex gap-2 bg-base-100">
		<a href="/ma-cave/vin/{vin.id}/bouteille/new" class="btn btn-primary flex-1">
			<i class="fa-solid fa-plus"></i>Ajouter un millésime
		</a>
		<a href="/ma-cave/vin/{vin.id}/update" class="btn" aria-label="Modifier le vin">
			<i class="fa-solid fa-pen"></i><span class="hidden sm:inline">Modifier</span>
		</a>
	</footer>
</article>
