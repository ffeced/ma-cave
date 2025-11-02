<script>
	import { Couleur } from '$lib/model/couleur';

	let { vin, vignobles, domaines, appelations } = $props();

	// initialisation des champs depuis la prop vin (ou valeurs par défaut)
	let couleur = $state(vin?.couleur ?? '');
	let domaine = $state(vin?.domaine?.nom ?? vin?.domaine ?? '');
	let cuvee = $state(vin?.cuvee ?? '');
	let vignoble = $state(vin?.vignoble?.nom ?? vin?.vignoble ?? '');
	let appelation = $state(vin?.appelation?.nom ?? vin?.appelation ?? '');
	let millesime = $state(vin?.millesime ?? new Date().getFullYear());
	let quantite = $state(vin?.quantite ?? 1);
	let commentaire = $state(vin?.commentaire ?? '');
	let existingImgUrl = $state(vin?.imgUrl ?? '');
</script>

<div>
	<select name="couleur" required class="select select-bordered m-4" bind:value={couleur}>
		<option disabled value="">Type (obligatoire)</option>
		{#each Object.values(Couleur) as color}
			<option value={color}>{color}</option>
		{/each}
	</select>

	<input
		name="domaine"
		type="text"
		required
		placeholder="Domaine (obligatoire)"
		class="input input-bordered m-4"
		list="domaines"
		bind:value={domaine}
	/>
	<datalist id="domaines">
		{#each domaines as d}
			<option value={d.nom}></option>
		{/each}
	</datalist>

	<input
		name="cuvee"
		type="text"
		required
		placeholder="Cuvée (obligatoire)"
		class="input input-bordered m-4"
		bind:value={cuvee}
	/>
</div>

<div>
	<input
		name="vignoble"
		type="text"
		placeholder="Vignoble"
		class="input input-bordered m-4"
		list="vignobles"
		bind:value={vignoble}
	/>
	<datalist id="vignobles">
		{#each vignobles as v}
			<option value={v.nom}></option>
		{/each}
	</datalist>

	<input
		name="appelation"
		type="text"
		placeholder="Appelation"
		class="input input-bordered m-4"
		bind:value={appelation}
	/>

	<input
		name="millesime"
		type="number"
		placeholder="Millésime"
		min="1900"
		max="2099"
		step="1"
		class="input input-bordered m-4"
		bind:value={millesime}
	/>
	<datalist id="appelations">
		{#each appelations as a}
			<option value={a.nom}></option>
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
		bind:value={quantite}
	/>
</div>

<div class="flex flex-col">
	<label for="avatar" class="mt-4 ml-4">Etiquette</label>
	<input type="file" id="avatar" name="avatar" class="file-input w-full max-w-md mb-4 ml-4" />
	{#if existingImgUrl}
		<!-- aperçu de l'image existante si présente -->
		<img
			src={existingImgUrl}
			alt="étiquette existante"
			class="w-40 h-40 object-contain ml-4 opacity-80"
		/>
	{/if}
</div>

<div>
	<textarea
		name="commentaire"
		placeholder="Commentaire"
		class="textarea textarea-bordered textarea-lg w-full max-w-xl m-4"
		bind:value={commentaire}
	></textarea>
</div>

<div>
	<button type="submit" class="btn btn-primary m-4">Ajouter</button>
	<a href="/ma-cave" class="btn btn-secondary m-4">Annuler</a>
</div>
