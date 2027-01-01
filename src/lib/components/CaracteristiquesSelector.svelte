<script lang="ts">
	type Caracteristique = { id: number; nom: string };

	let {
		caracteristiques,
		selected = []
	}: { caracteristiques: Caracteristique[]; selected?: Caracteristique[] } = $props();

	// Ensemble réactif des ids sélectionnés, initialisé depuis `selected`.
	// svelte-ignore state_referenced_locally
	let selectedIds = $state(new Set(selected.map((c) => c.id)));

	function toggle(id: number) {
		selectedIds = selectedIds.has(id)
			? new Set([...selectedIds].filter((selectedId) => selectedId !== id))
			: new Set([...selectedIds, id]);
	}
</script>

<div class="flex flex-col m-4">
	<span class="fieldset-label mb-2">Caractéristiques</span>
	<div class="flex flex-wrap gap-2">
		{#each caracteristiques as caracteristique (caracteristique.id)}
			<button
				type="button"
				class="badge badge-lg cursor-pointer select-none {selectedIds.has(caracteristique.id)
					? 'badge-primary'
					: 'badge-outline'}"
				aria-pressed={selectedIds.has(caracteristique.id)}
				onclick={() => toggle(caracteristique.id)}
			>
				{caracteristique.nom}
			</button>
		{/each}
	</div>

	<!-- Champs cachés soumis avec le formulaire, un par caractéristique sélectionnée -->
	{#each selectedIds as id (id)}
		<input type="hidden" name="caracteristiques" value={id} />
	{/each}
</div>
