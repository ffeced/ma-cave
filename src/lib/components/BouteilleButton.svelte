<script lang="ts">
	import type { Bouteille } from '../../generated/client';
	import type { VinWithRelations as Vin } from '#lib/model/vin.js';

	export let vin: Vin;
	export let bouteille: Bouteille;
</script>

<a href="/ma-cave/vin/{vin.id}/bouteille/{bouteille.id}" class="btn btn-accent m-1"
	>{bouteille.millesime}
	{bouteille.volume === '0,75L' ? '' : '(' + bouteille.volume + ')'} x{bouteille.quantite}</a
>
