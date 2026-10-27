<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import { Couleur } from '#lib/model/couleur.js';

	import type { Bouteille } from '../../generated/client';
	import type { VinWithRelations as Vin } from '#lib/model/vin.js';

	let data = $props();
	let searchQuery = $state('');
	let couleur = $state('Couleur');
	let millesime = $state('Millesime');
	let volume = $state('Volume');

	// Fonction pour filtrer les vins en fonction de la recherche sur tous les champs
	const filterVins = (vin: Vin) => {
		const query = searchQuery.toLowerCase();
		return (
			(vin.appelation?.nom.toLowerCase().includes(query) ||
				vin.domaine?.nom.toLowerCase().includes(query) ||
				vin.cuvee.toLowerCase().includes(query)) &&
			(couleur === 'Couleur' || vin.couleur === couleur) &&
			(millesime === 'Millesime' ||
				vin.bouteilles?.some((bouteille: Bouteille) => bouteille.millesime === +millesime)) &&
			(volume === 'Volume' ||
				vin.bouteilles?.some((bouteille: Bouteille) => bouteille.volume === volume))
		);
	};

	let filteredVins = $derived(data?.data?.vins.filter(filterVins));
	let millesimes = $derived(
		[
			...new Set(
				data?.data?.vins
					.map((vin: Vin) => vin?.bouteilles?.map((bouteille: Bouteille) => bouteille.millesime))
					.flat()
			)
		].sort()
	);

	let volumes = $derived(
		[
			...new Set(
				data?.data?.vins
					.map((vin: Vin) => vin?.bouteilles?.map((bouteille: Bouteille) => bouteille.volume))
					.flat()
			)
		].sort()
	);
</script>

<div class="min-h-full px-6 py-12 lg:px-8">
	<div class="flex flex-row flex-wrap">
		<label class="input input-bordered flex items-center gap-2 m-2">
			<input type="text" class="grow" placeholder="Recherche" bind:value={searchQuery} />
			<i class="fa fa-search"></i>
		</label>
		<select name="couleur" class="select select-bordered gap-2 m-2" bind:value={couleur}>
			<option selected>Couleur</option>
			{#each Object.values(Couleur) as color}
				<option>{color}</option>
			{/each}
		</select>
		<select name="millesime" class="select select-bordered gap-2 m-2" bind:value={millesime}>
			<option selected>Millesime</option>
			{#each millesimes as annee}
				<option value={annee}>
					{annee}
				</option>
			{/each}
		</select>
		<select name="volume" class="select select-bordered gap-2 m-2" bind:value={volume}>
			<option selected>Volume</option>
			{#each volumes as vol}
				<option value={vol}>
					{vol}
				</option>
			{/each}
		</select>
	</div>
	<div class="flex flex-row flex-wrap">
		{#each filteredVins as vin, i}
			<Card {vin}></Card>
		{/each}
	</div>
</div>
