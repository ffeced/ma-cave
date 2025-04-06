<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import type { Vin } from '@prisma/client';

    let data = $props();
	let searchQuery = $state('');

    

	// Fonction pour filtrer les vins en fonction de la recherche sur tous les champs
	const filterVins = (vin: Vin) => {
		const query = searchQuery.toLowerCase();
		return (
			vin.appelation.toLowerCase().includes(query) ||
			vin.couleur.toLowerCase().includes(query) ||
			vin.domaine?.nom.toLowerCase().includes(query) ||
			('' + vin.millesime).toLowerCase().includes(query) ||
			vin.cuvee.toLowerCase().includes(query)
		);
	};

	
    let filteredVins = $derived(data?.data?.vins.filter(filterVins));
	
	$effect(() => {
		console.log('searchQuery', searchQuery);
        console.log('filteredVins', filteredVins?.length);
        console.log('data?.vins', data?.data?.vins?.length);

	});
    
</script>

<label class="input input-bordered flex items-center gap-2">
	<input type="text" class="grow" placeholder="Search" bind:value={searchQuery} />
	<i class="fa fa-search"></i>
</label>
<div class="flex flex-row flex-wrap">
	{#each  filteredVins as vin, i}
		<Card {vin}></Card>
	{/each}
</div>
