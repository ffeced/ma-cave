<script lang="ts">
	import BouteilleButton from '#lib/components/BouteilleButton.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let vin = $derived(data.vins);
</script>

<div class="w-full bg-base-100 flex items-center justify-center">
	<div class="card lg:card-side bg-base-100 shadow-xl w-full max-w-4xl overflow-hidden">
		<figure class="lg:w-1/2 shrink-0">
			{#if vin.imgUrl}
				<img src={vin.imgUrl} alt="Etiquette" class="w-full h-full object-contain" />
			{:else}
				<img src="/vin.png" alt="Etiquette" class="w-full h-full object-contain opacity-60" />
			{/if}
		</figure>
		<div class="card-body lg:w-1/2">
			<h2 class="card-title text-2xl">
				<a href="/ma-cave/domaine/{vin?.domaine?.id}" class="link link-hover">{vin?.domaine?.nom}</a
				>
			</h2>
			<p class="text-xl">{vin?.cuvee}</p>
			<p class="text-lg text-gray-600">{vin?.appelation?.nom}</p>
			<p class="text-gray-600">
				{vin.couleur}{#if vin.vignoble?.nom}
					· {vin.vignoble.nom}{/if}
			</p>
			{#if vin.caracteristiques?.length}
				<div class="flex flex-wrap gap-2 mt-2">
					{#each vin.caracteristiques as caracteristique}
						<span class="badge badge-primary">{caracteristique.nom}</span>
					{/each}
				</div>
			{/if}
			{#if vin.commentaire}
				<div class="alert mt-2">
					{vin.commentaire}
				</div>
			{/if}
			<div>
				{#each vin.bouteilles as bouteille}
					<BouteilleButton {vin} {bouteille}></BouteilleButton>
				{/each}
			</div>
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
