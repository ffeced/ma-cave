<script lang="ts">
	import { couleurDot, stock } from '#lib/model/vin.js';
	import type { Bouteille } from '../../generated/client';

	type Props = {
		vin: {
			id: number;
			cuvee: string;
			couleur: string;
			imgUrl: string | null;
			domaine?: { nom: string } | null;
			appelation?: { nom: string } | null;
			bouteilles: Bouteille[];
		};
		/** Intercepte le clic (ouverture en tiroir). Sans lui, le lien ouvre la fiche complète. */
		onopen?: (event: MouseEvent) => void;
	};

	let { vin, onopen }: Props = $props();
	let total = $derived(stock(vin));
	let millesimes = $derived(
		vin.bouteilles
			.filter((b) => b.quantite > 0)
			.map((b) => b.millesime)
			.sort()
			.join(', ')
	);
</script>

<a href="/ma-cave/vin/{vin.id}" class="group flex flex-col gap-2 min-w-0" onclick={onopen}>
	<figure
		class="relative aspect-[3/4] w-full rounded-box bg-white border border-base-300 overflow-hidden transition-transform duration-150 group-hover:-translate-y-1 group-focus-visible:-translate-y-1"
	>
		<img
			src={vin.imgUrl ?? '/vin.png'}
			alt="Étiquette {vin.domaine?.nom} {vin.cuvee}"
			class="w-full h-full object-contain {vin.imgUrl ? '' : 'opacity-60 p-6'}"
			loading="lazy"
		/>
		<span
			class="badge badge-sm absolute top-2 right-2 font-semibold tabular-nums {total
				? 'bg-base-100/90'
				: 'badge-ghost'}"
		>
			{total ? `×${total}` : 'Bu'}
		</span>
	</figure>
	<div class="min-w-0">
		<p class="text-xs uppercase tracking-wider font-semibold opacity-60 truncate">
			{vin.domaine?.nom}
		</p>
		<p class="font-semibold leading-tight">{vin.cuvee}</p>
		<p class="text-sm opacity-70 flex items-center gap-1.5 min-w-0">
			<span class="size-2 rounded-full shrink-0 {couleurDot(vin.couleur)}"></span>
			<span class="truncate">{[vin.appelation?.nom, millesimes].filter(Boolean).join(' · ')}</span>
		</p>
	</div>
</a>
