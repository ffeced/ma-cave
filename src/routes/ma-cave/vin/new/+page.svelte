<script lang="ts">
	import VinForm from '#lib/components/VinForm.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="flex flex-col items-center justify-center">
	<form method="POST" enctype="multipart/form-data" action="?/create">
		<VinForm
			vin={{}}
			vignobles={data.vignobles}
			domaines={data.domaines}
			appelations={data.appelations}
			caracteristiques={data.caracteristiques}
		/>
		<div>
			<button type="submit" class="btn btn-primary m-4">Ajouter</button>
			<a href="/ma-cave" class="btn btn-secondary m-4">Annuler</a>
		</div>
	</form>
</div>
