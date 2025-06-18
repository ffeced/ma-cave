<script lang="ts">
	import type { Vin } from '@prisma/client';

	export let vin: Vin;
</script>

<div class="card card-compact w-64 bg-base-100 shadow-xl m-3">
	<figure class="aspect-[4/3] w-full">
		<img src="vin.png" alt="Shoes" class="w-full h-full object-contain" />
	</figure>
	<div class="card-body">
		<h2 class="card-title">{vin?.domaine?.nom} {vin?.cuvee}</h2>
		<h3>{vin?.millesime} - {vin.couleur}</h3>
		<p>{vin?.appelation}</p>
		Quantité : {vin?.quantite}
		<div class="card-actions justify-end">
			<a href="/ma-cave/vin/{vin.id}" class="btn btn-primary">Voir</a>
		</div>
	</div>
</div>
