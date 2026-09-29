<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let domaine = $derived(data.domaine);
</script>

<div class="w-full bg-base-100 flex items-center justify-center">
	<div class="card lg:card-side bg-base-100 shadow-xl w-full max-w-4xl overflow-hidden">
		<figure class="lg:w-1/2 shrink-0">
			{#if domaine.logoUrl}
				<img src={domaine.logoUrl} alt="Logo du domaine" class="w-full h-full object-contain" />
			{:else}
				<img src="/vin.png" alt="Logo du domaine" class="w-full h-full object-contain opacity-60" />
			{/if}
		</figure>
		<div class="card-body lg:w-1/2">
			<h2 class="card-title text-2xl">{domaine.nom}</h2>
			{#if domaine.adresse}
				<p class="text-lg text-gray-600">{domaine.adresse}</p>
			{/if}
			{#if domaine.telephone}
				<p>
					<a href="tel:{domaine.telephone}" class="link link-hover">{domaine.telephone}</a>
				</p>
			{/if}
			{#if domaine.siteInternet}
				<p>
					<a
						href={domaine.siteInternet}
						target="_blank"
						rel="noopener noreferrer"
						class="link link-hover">{domaine.siteInternet}</a
					>
				</p>
			{/if}
			<div class="card-actions justify-end mt-4">
				<a href="/ma-cave" class="btn btn-secondary">Retour à la cave</a>
			</div>
		</div>
	</div>
</div>
