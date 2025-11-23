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

<select
	name="volume"
	required
	class="select select-bordered m-4"
	disabled={!!bouteille.id}
	bind:value={bouteille.volume}
>
	<option selected value={'0,75L'}>{'0,75L'}</option>
	<option value={'1,5L'}>{'1,5L'}</option>
	<option value={'0,375L'}>{'0,375L'}</option>
</select>

<input
	name="quantite"
	type="number"
	required
	placeholder="Quantité (obligatoire)"
	class="input input-bordered m-4"
	bind:value={bouteille.quantite}
/>
<div>
	<textarea
		name="commentaire"
		placeholder="Commentaire"
		class="textarea textarea-bordered textarea-lg w-full max-w-xl m-4"
		bind:value={bouteille.commentaire}
	></textarea>
</div>
