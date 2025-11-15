<script lang="ts">
	import { page } from '$app/stores';
	import BouteilleForm from '$lib/components/BouteilleForm.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="flex flex-col items-center justify-center">
	<div class="w-full max-w-2xl p-4 text-center">
		<figure
			class="mx-auto mb-4 w-48 md:w-72 aspect-[4/3] bg-base-200 rounded-lg overflow-hidden flex items-center justify-center"
		>
			{#if data.bouteille?.vin?.imgUrl}
				<img
					src={data.bouteille.vin.imgUrl}
					alt="Étiquette"
					class="max-w-full max-h-full object-contain"
				/>
			{:else}
				<img
					src="/vin.png"
					alt="Étiquette par défaut"
					class="max-w-full max-h-full object-contain opacity-60"
				/>
			{/if}
		</figure>

		<h1 class="text-2xl font-bold">
			{data.bouteille?.vin?.domaine?.nom ?? 'Domaine inconnu'}
			<span class="font-normal text-lg"> — {data.bouteille?.vin?.cuvee ?? 'Cuvée inconnue'}</span>
		</h1>
	</div>

	<div class="flex flex-col items-center justify-center">
		<form method="POST" enctype="multipart/form-data" action="?/update">
			{#if $page.form?.error}
				<div class="alert alert-error mb-4">{$page.form.error}</div>
			{/if}
			<BouteilleForm bouteille={data.bouteille} />
			<div>
				<button type="submit" class="btn btn-primary m-4">Ajouter</button>
				<a href="/ma-cave/vin/{data.bouteille?.vin?.id}" class="btn btn-secondary m-4">Annuler</a>
			</div>
		</form>
	</div>
</div>
