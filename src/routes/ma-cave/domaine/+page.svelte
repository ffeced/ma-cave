<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="px-3 sm:px-6 py-5 flex flex-col gap-4">
	<div class="flex items-baseline justify-between gap-2">
		<h1 class="text-2xl font-semibold">Domaines</h1>
		<span class="text-sm opacity-60">{data.domaines.length} domaines</span>
	</div>

	{#if data.domaines.length}
		<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.domaines as domaine (domaine.id)}
				<li>
					<a
						href="/ma-cave/domaine/{domaine.id}"
						class="bg-base-100 rounded-box p-4 flex items-center gap-4 hover:shadow-md focus-visible:shadow-md transition-shadow"
					>
						<span
							class="size-14 shrink-0 rounded-full bg-white border border-base-300 overflow-hidden grid place-items-center"
						>
							<img
								src={domaine.logoUrl ?? '/vin.png'}
								alt=""
								class="w-full h-full object-contain {domaine.logoUrl ? 'p-1' : 'opacity-60 p-3'}"
							/>
						</span>
						<span class="min-w-0 flex-1">
							<span class="block font-semibold truncate">{domaine.nom}</span>
							<span class="block text-sm opacity-60 truncate">
								{[domaine.ville, domaine.pays].filter(Boolean).join(', ') || '—'}
							</span>
						</span>
						<span class="text-right text-sm tabular-nums shrink-0">
							<span class="block font-semibold">×{domaine.bouteilles}</span>
							<span class="block opacity-60">{domaine.vins} vin{domaine.vins > 1 ? 's' : ''}</span>
						</span>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="opacity-70">
			Les domaines apparaissent ici dès que tu ajoutes un vin.
			<a href="/ma-cave/vin/new" class="link">Ajouter un vin</a>
		</p>
	{/if}
</div>
