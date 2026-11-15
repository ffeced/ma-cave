<script lang="ts">
	import VinCard from '#lib/components/VinCard.svelte';
	import VinFiche from '#lib/components/VinFiche.svelte';
	import { Couleur } from '#lib/model/couleur.js';
	import { stock, type VinWithRelations as Vin } from '#lib/model/vin.js';
	import { search } from '#lib/stores/search.svelte.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let couleur = $state('');
	let millesime = $state('');
	let volume = $state('');

	const matches = (vin: Vin) => {
		const query = search.query.trim().toLowerCase();
		return (
			(!query ||
				[vin.domaine.nom, vin.cuvee, vin.appelation?.nom].some((champ) =>
					champ?.toLowerCase().includes(query)
				)) &&
			(!couleur || vin.couleur === couleur) &&
			(!millesime || vin.bouteilles.some((b) => b.millesime === +millesime)) &&
			(!volume || vin.bouteilles.some((b) => b.volume === volume))
		);
	};

	let vins = $derived(data.vins.filter(matches));
	let total = $derived(data.vins.reduce((sum, vin) => sum + stock(vin), 0));
	let millesimes = $derived(
		[...new Set(data.vins.flatMap((vin) => vin.bouteilles.map((b) => b.millesime)))].sort()
	);
	let volumes = $derived(
		[...new Set(data.vins.flatMap((vin) => vin.bouteilles.map((b) => b.volume)))]
			.filter((v): v is string => !!v)
			.sort()
	);
	let filtered = $derived(!!(couleur || millesime || volume || search.query.trim()));

	// Fiche vin en tiroir : l'URL devient /ma-cave/vin/:id sans quitter la grille (shallow routing).
	let ouvert = $derived(data.vins.find((vin) => vin.id === page.state.vinId));

	const ouvrir = (event: MouseEvent, id: number) => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return; // nouvel onglet : on laisse le lien ouvrir la fiche complète
		}
		event.preventDefault();
		goto(`/ma-cave/vin/${id}`, { state: { vinId: id }, shallow: true });
	};
	const fermer = () => history.back();

	const reset = () => {
		couleur = millesime = volume = search.query = '';
	};
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape' && ouvert) fermer();
	}}
/>

<div class="drawer drawer-end">
	<input
		id="fiche-vin"
		type="checkbox"
		class="drawer-toggle"
		checked={!!ouvert}
		onchange={(event) => {
			if (!event.currentTarget.checked) fermer();
		}}
	/>

	<div class="drawer-content px-3 sm:px-6 py-5 flex flex-col gap-5">
		<div class="flex flex-wrap items-center gap-2">
			<form class="filter" aria-label="Couleur">
				<input
					class="btn btn-sm rounded-full filter-reset"
					type="radio"
					name="couleur"
					value=""
					aria-label="Toute la cave · {total}"
					bind:group={couleur}
				/>
				{#each Object.values(Couleur) as c (c)}
					<input
						class="btn btn-sm rounded-full"
						type="radio"
						name="couleur"
						value={c}
						aria-label={c}
						bind:group={couleur}
					/>
				{/each}
			</form>
			<select
				class="select select-sm rounded-full w-auto"
				aria-label="Millésime"
				bind:value={millesime}
			>
				<option value="">Tous millésimes</option>
				{#each millesimes as annee (annee)}
					<option value={String(annee)}>{annee}</option>
				{/each}
			</select>
			<select class="select select-sm rounded-full w-auto" aria-label="Volume" bind:value={volume}>
				<option value="">Tous volumes</option>
				{#each volumes as vol (vol)}
					<option value={vol}>{vol}</option>
				{/each}
			</select>
			<a href="/ma-cave/domaine" class="btn btn-sm btn-ghost rounded-full">
				<i class="fa-solid fa-house-chimney"></i>Domaines
			</a>
			{#if filtered}
				<span class="text-sm opacity-60 ml-auto">{vins.length} sur {data.vins.length} vins</span>
			{/if}
		</div>

		{#if vins.length}
			<div
				class="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] sm:gap-x-5"
			>
				{#each vins as vin (vin.id)}
					<VinCard {vin} onopen={(event) => ouvrir(event, vin.id)} />
				{/each}
			</div>
		{:else if data.vins.length}
			<div class="text-center py-16 flex flex-col items-center gap-3">
				<p class="opacity-70">Aucun vin ne correspond à ces filtres.</p>
				<button type="button" class="btn btn-sm" onclick={reset}>Effacer les filtres</button>
			</div>
		{:else}
			<div class="text-center py-16 flex flex-col items-center gap-3">
				<p class="opacity-70">Ta cave est vide.</p>
				<a href="/ma-cave/vin/new" class="btn btn-primary">Ajouter un premier vin</a>
			</div>
		{/if}
	</div>

	<div class="drawer-side z-40">
		<label for="fiche-vin" aria-label="Fermer la fiche" class="drawer-overlay"></label>
		<div class="bg-base-100 h-full w-full sm:w-[28rem] shadow-xl">
			{#if ouvert}
				<VinFiche vin={ouvert} onclose={fermer} />
			{/if}
		</div>
	</div>
</div>

<!-- Pastilles de couleur sur les puces du filtre -->
<style>
	.filter :global(input[aria-label='Rouge'])::before,
	.filter :global(input[aria-label='Blanc'])::before,
	.filter :global(input[aria-label='Rosé'])::before {
		content: '';
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 9999px;
		margin-right: 0.375rem;
		background: var(--dot);
	}
	.filter :global(input[aria-label='Rouge']) {
		--dot: #8e1b2c;
	}
	.filter :global(input[aria-label='Blanc']) {
		--dot: #cfb74e;
	}
	.filter :global(input[aria-label='Rosé']) {
		--dot: #e3929b;
	}
</style>
