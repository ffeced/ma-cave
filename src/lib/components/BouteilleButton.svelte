<script lang="ts">
	import type { Bouteille, Vin } from '@prisma/client';

	export let vin: Vin;
	export let bouteille: Bouteille;
</script>

<a href="/ma-cave/vin/{vin.id}/bouteille/{bouteille.id}" class="btn btn-accent m-1"
	>{bouteille.millesime}
	{bouteille.volume === '0,75L' ? '' : '(' + bouteille.volume + ')'} x{bouteille.quantite}</a
>
