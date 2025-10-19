<script>
	import { Couleur } from '$lib/model/couleur';

	let { vignobles, domaines, appelations } = $props();
</script>

<div>
	<select name="couleur" required class="select select-bordered m-4">
		<option disabled selected>Type (obligatoire)</option>
		{#each Object.values(Couleur) as color}
			<option>{color}</option>
		{/each}
	</select>
	<input
		name="domaine"
		type="text"
		required
		placeholder="Domaine (obligatoire)"
		class="input input-bordered m-4"
		list="domaines"
	/>
	<datalist id="domaines">
		{#each domaines as domaine}
			<option value={domaine.nom}></option>
		{/each}
	</datalist>
	<input
		name="cuvee"
		type="text"
		required
		placeholder="Cuvée (obligatoire)"
		class="input input-bordered m-4"
	/>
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
		max="2025"
		step="1"
		value="2025"
		class="input input-bordered m-4"
		list="appelations"
	/>
	<datalist id="appelations">
		{#each appelations as appelation}
			<option value={appelation.nom}></option>
		{/each}
	</datalist>
</div>
<div>
	<input
		name="quantite"
		type="number"
		required
		placeholder="Quantité"
		class="input input-bordered m-4"
	/>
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
	<a href="/ma-cave" class="btn btn-secondary m-4">Annuler</a>
</div>
