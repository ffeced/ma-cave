<script lang="ts">
	import BouteilleButton from './BouteilleButton.svelte';

	import type { VinWithRelations as Vin } from '#lib/model/vin.js';

	export let vin: Vin;
</script>

<div class="card card-compact w-64 bg-base-100 shadow-xl m-3">
	<figure class="aspect-[4/3] w-full">
		{#if vin.imgUrl}
			<img src={vin.imgUrl} alt="Etiquette" class="w-full h-full object-contain" />
		{:else}
			<img src="vin.png" alt="Shoes" class="w-full h-full object-contain" />
		{/if}
	</figure>
	<div class="card-body">
		<h2 class="card-title">{vin?.domaine?.nom} {vin?.cuvee}</h2>
		<h3>{vin.couleur}</h3>
		<p>{vin?.appelation?.nom}</p>
		<div>
			{#each vin.bouteilles as bouteille}
				<BouteilleButton {vin} {bouteille}></BouteilleButton>
			{/each}
		</div>
		<div class="card-actions justify-end">
			<a href="/ma-cave/vin/{vin.id}" class="btn btn-primary">Voir</a>
		</div>
	</div>
</div>
