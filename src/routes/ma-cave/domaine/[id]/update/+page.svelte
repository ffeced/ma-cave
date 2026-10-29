<script lang="ts">
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let domaine = $derived(data.domaine);
</script>

<div class="flex flex-col items-center justify-center">
	<h2 class="text-2xl m-4">{domaine.nom}</h2>
	<form
		method="POST"
		enctype="multipart/form-data"
		action="?/update"
		class="flex flex-col w-full max-w-md"
	>
		{#if form?.message}
			<div role="alert" class="alert alert-error m-4">{form.message}</div>
		{/if}
		<div class="flex flex-col">
			<label for="logo" class="mt-4 ml-4">Logo</label>
			<input type="file" id="logo" name="logo" accept="image/*" class="file-input m-4 w-full" />
			{#if domaine.logoUrl}
				<img
					src={domaine.logoUrl}
					alt="Logo actuel"
					class="w-40 h-40 object-contain ml-4 opacity-80"
				/>
				<label class="label cursor-pointer justify-start gap-2 ml-4 mt-2">
					<input type="checkbox" name="supprimerLogo" class="checkbox" />
					Supprimer le logo
				</label>
			{/if}
		</div>
		<input
			name="rue"
			type="text"
			placeholder="Rue"
			autocomplete="street-address"
			class="input input-bordered m-4"
			value={domaine.rue ?? ''}
		/>
		<div class="flex">
			<input
				name="codePostal"
				type="text"
				placeholder="Code postal"
				autocomplete="postal-code"
				maxlength="10"
				class="input input-bordered m-4 w-1/3"
				value={domaine.codePostal ?? ''}
			/>
			<input
				name="ville"
				type="text"
				placeholder="Ville"
				autocomplete="address-level2"
				class="input input-bordered m-4 flex-1"
				value={domaine.ville ?? ''}
			/>
		</div>
		<input
			name="pays"
			type="text"
			placeholder="Pays"
			autocomplete="country-name"
			class="input input-bordered m-4"
			value={domaine.pays ?? ''}
		/>
		<input
			name="telephone"
			type="tel"
			autocomplete="tel"
			placeholder="Téléphone"
			class="input input-bordered m-4"
			value={domaine.telephone ?? ''}
		/>
		<input
			name="siteInternet"
			type="url"
			placeholder="Site internet (https://…)"
			class="input input-bordered m-4"
			value={domaine.siteInternet ?? ''}
		/>
		<div>
			<button type="submit" class="btn btn-primary m-4">Enregistrer</button>
			<a href="/ma-cave/domaine/{domaine.id}" class="btn btn-secondary m-4">Annuler</a>
		</div>
	</form>
</div>
