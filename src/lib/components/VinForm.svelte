<script lang="ts">
	import { Couleur } from '#lib/model/couleur.js';
	import CaracteristiquesSelector from './CaracteristiquesSelector.svelte';

	let { vin, vignobles, domaines, appelations, caracteristiques } = $props();

	// initialisation des champs depuis la prop vin (ou valeurs par défaut)
	// svelte-ignore state_referenced_locally
	let couleur = $state(vin?.couleur ?? '');
	// svelte-ignore state_referenced_locally
	let domaine = $state(vin?.domaine?.nom ?? vin?.domaine ?? '');
	// svelte-ignore state_referenced_locally
	let cuvee = $state(vin?.cuvee ?? '');
	// svelte-ignore state_referenced_locally
	let vignoble = $state(vin?.vignoble?.nom ?? vin?.vignoble ?? '');
	// svelte-ignore state_referenced_locally
	let appelation = $state(vin?.appelation?.nom ?? vin?.appelation ?? '');
	// svelte-ignore state_referenced_locally
	let commentaire = $state(vin?.commentaire ?? '');
	// svelte-ignore state_referenced_locally
	let existingImgUrl = $state(vin?.imgUrl ?? '');
</script>

<div>
	<select name="couleur" required class="select select-bordered m-4" bind:value={couleur}>
		<option disabled value="">Type (obligatoire)</option>
		{#each Object.values(Couleur) as color (color)}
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
		{#each domaines as d (d.id)}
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
		{#each vignobles as v (v.id)}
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

	<datalist id="appelations">
		{#each appelations as a (a.id)}
			<option value={a.nom}></option>
		{/each}
	</datalist>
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
		bind:value={commentaire}></textarea>
</div>

<CaracteristiquesSelector {caracteristiques} selected={vin?.caracteristiques ?? []} />
