<script lang="ts">
	import type { PageData } from './$types';
	import { THEMES, theme, setTheme } from '#lib/stores/theme.js';

	let params: { data: PageData } = $props();
</script>

<h1>Utilisateur connecté : {params.data.connectedUser}</h1>

<div class="form-control w-full max-w-xs mt-4">
	<label class="label" for="theme-select">
		<span class="label-text">Thème</span>
	</label>
	<select
		id="theme-select"
		class="select select-bordered w-full max-w-xs"
		value={$theme}
		onchange={(e) => setTheme(e.currentTarget.value as (typeof THEMES)[number])}
	>
		{#each THEMES as t (t)}
			<option value={t}>{t}</option>
		{/each}
	</select>
</div>
