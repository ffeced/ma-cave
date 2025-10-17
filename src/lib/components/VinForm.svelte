<script>
	import { Couleur } from '$lib/model/couleur';

	let { vignobles } = $props();
</script>

<div>
	<select name="couleur" class="select select-bordered w-full max-w-48 m-4">
		<option disabled selected>Type</option>
		{#each Object.values(Couleur) as color}
			<option>{color}</option>
		{/each}
	</select>
	<input name="domaine" type="text" placeholder="Domaine" class="input input-bordered m-4" />
	<input name="cuvee" type="text" placeholder="Cuvée" class="input input-bordered m-4" />
</div>
<div>
	<input
		name="vignoble"
		type="text"
		placeholder="Vignoble"
		class="input input-bordered m-4"
		list="vignobles"
	/>
	<datalist id="vignobles">
		{#each vignobles as vignoble}
			<option value={vignoble.nom}></option>
		{/each}
	</datalist>
	<input name="appelation" type="text" placeholder="Appelation" class="input input-bordered m-4" />
	<input
		name="millesime"
		type="number"
		placeholder="Millésime"
		min="1900"
		max="2024"
		step="1"
		value="2024"
		class="input input-bordered m-4"
	/>
</div>
<div>
	<input name="quantite" type="number" placeholder="Quantité" class="input input-bordered m-4" />
</div>
<div class="flex flex-col">
	<label for="avatar" class="mt-4 ml-4">Etiquette</label>
	<input type="file" id="avatar" name="avatar" class="file-input w-full max-w-md mb-4 ml-4" />
</div>
<div>
	<textarea
		name="commentaire"
		placeholder="Commentaire"
		class="textarea textarea-bordered textarea-lg w-full max-w-xl m-4"
	></textarea>
</div>
<div>
	<button type="submit" class="btn btn-primary m-4">Ajouter</button>
	<button class="btn btn-secondary m-4">Annuler</button>
</div>
