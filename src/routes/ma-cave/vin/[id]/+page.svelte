<script lang="ts">
	import BouteilleButton from '$lib/components/BouteilleButton.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let vin = $derived(data.vins);
</script>

<div class="w-full bg-base-100 flex items-center justify-center">
	<div
		class="card card-xl bg-base-100 shadow-xl w-full max-w-3xl max-h-[calc(100vh-5rem)] overflow-hidden"
	>
		<figure class="w-full">
			{#if vin.imgUrl}
				<img src={vin.imgUrl} alt="Etiquette" class="w-full h-full object-contain" />
			{:else}
				<img src="/vin.png" alt="Shoes" class="w-full h-full object-contain opacity-60" />
			{/if}
		</figure>
		<div class="card-body">
			<h2 class="card-title text-2xl">
				<a href="/ma-cave/domaine/{vin?.domaine?.id}" class="link link-hover">{vin?.domaine?.nom}</a>
				<span class="font-normal">{vin?.cuvee}</span>
			</h2>
			<p class="text-lg text-gray-600">{vin?.appelation?.nom}</p>
			<div>
				{#each vin.bouteilles as bouteille}
					<BouteilleButton {vin} {bouteille}></BouteilleButton>
				{/each}
			</div>
			{#if vin.commentaire}
				<div class="alert mt-2">
					{vin.commentaire}
				</div>
			{/if}
			{#if vin.caracteristiques?.length}
				<div class="flex flex-wrap gap-2 mt-2">
					{#each vin.caracteristiques as caracteristique}
						<span class="badge badge-primary">{caracteristique.nom}</span>
					{/each}
				</div>
			{/if}
			<div class="card-actions justify-end mt-4">
				<a href="/ma-cave/vin/{vin.id}/bouteille/new" class="btn btn-primary"
					>Ajouter une bouteille</a
				>
				<a href="/ma-cave/vin/{vin.id}/update" class="btn btn-primary">Modifier</a>
				<a href="/ma-cave" class="btn btn-secondary">Retour à la cave</a>
			</div>
		</div>
	</div>
</div>
