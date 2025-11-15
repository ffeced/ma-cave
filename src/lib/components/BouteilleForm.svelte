<script lang="ts">
	let { bouteille } = $props();
</script>

<input
	name="millesime"
	type="number"
	required
	placeholder="Millesime (obligatoire)"
	class="input input-bordered m-4"
	disabled={!!bouteille.id}
	bind:value={bouteille.millesime}
/>

<input
	name="quantite"
	type="number"
	required
	placeholder="Quantité (obligatoire)"
	class="input input-bordered m-4"
	bind:value={bouteille.quantite}
/>
