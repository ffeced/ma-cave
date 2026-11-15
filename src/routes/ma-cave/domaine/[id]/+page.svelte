<script lang="ts">
	import VinCard from '#lib/components/VinCard.svelte';
	import { stock } from '#lib/model/vin.js';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let domaine = $derived(data.domaine);
	let total = $derived(domaine.Vin.reduce((sum, vin) => sum + stock(vin), 0));
	let lieu = $derived([domaine.codePostal, domaine.ville].filter(Boolean).join(' '));
	let site = $derived(domaine.siteInternet?.replace(/^https?:\/\//, '').replace(/\/$/, ''));
</script>

<div class="px-3 sm:px-6 py-5 flex flex-col gap-5">
	<a href="/ma-cave/domaine" class="link link-hover self-start opacity-70">
		<i class="fa-solid fa-chevron-left text-xs"></i> Domaines
	</a>

	<section class="bg-base-100 rounded-box p-5 sm:p-6 flex flex-wrap items-center gap-5">
		<figure
			class="size-24 shrink-0 rounded-full bg-white border border-base-300 overflow-hidden grid place-items-center"
		>
			<img
				src={domaine.logoUrl ?? '/vin.png'}
				alt="Logo du domaine"
				class="w-full h-full object-contain {domaine.logoUrl ? 'p-2' : 'opacity-60 p-5'}"
			/>
		</figure>
		<div class="flex-1 min-w-56 flex flex-col gap-2">
			<h1 class="text-2xl font-semibold">{domaine.nom}</h1>
			{#if domaine.rue || lieu || domaine.pays}
				<address class="not-italic opacity-70 text-sm">
					{[domaine.rue, lieu, domaine.pays].filter(Boolean).join(', ')}
				</address>
			{/if}
			<div class="flex flex-wrap gap-2">
				{#if domaine.telephone}
					<a href="tel:{domaine.telephone}" class="btn btn-sm rounded-full">
						<i class="fa-solid fa-phone"></i>{domaine.telephone}
					</a>
				{/if}
				{#if domaine.siteInternet}
					<a
						href={domaine.siteInternet}
						target="_blank"
						rel="noopener noreferrer"
						class="btn btn-sm rounded-full"
					>
						<i class="fa-solid fa-globe"></i>{site}
					</a>
				{/if}
			</div>
		</div>
		{#if data.isAdmin}
			<a href="/ma-cave/domaine/{domaine.id}/update" class="btn">
				<i class="fa-solid fa-pen"></i>Modifier
			</a>
		{/if}
	</section>

	<div class="flex items-baseline justify-between gap-2">
		<h2 class="text-lg font-semibold">Ses vins dans ma cave</h2>
		<span class="text-sm opacity-60 tabular-nums">{total} bouteille{total > 1 ? 's' : ''}</span>
	</div>
	{#if domaine.Vin.length}
		<div
			class="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] sm:gap-x-5"
		>
			{#each domaine.Vin as vin (vin.id)}
				<VinCard vin={{ ...vin, domaine }} />
			{/each}
		</div>
	{:else}
		<p class="opacity-70">Aucun vin de ce domaine dans ta cave.</p>
	{/if}
</div>
