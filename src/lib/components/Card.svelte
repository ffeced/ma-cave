<script lang="ts">
	import type { Vin } from '@prisma/client';

	export let vin: Vin;
</script>

<div class="card card-compact w-64 bg-base-100 shadow-xl m-3">
	<figure>
		<img
			src="https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp"
			alt="Shoes"
		/>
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
