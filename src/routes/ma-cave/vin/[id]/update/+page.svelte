<script lang="ts">
	import type { PageData } from './$types';
	import VinForm from '#lib/components/VinForm.svelte';

	let { data }: { data: PageData } = $props();
</script>

<div class="flex flex-col items-center justify-center">
	<form method="POST" enctype="multipart/form-data" action="?/update">
		<VinForm
			vin={data.vin}
			vignobles={data.vignobles}
			domaines={data.domaines}
			appelations={data.appelations}
			caracteristiques={data.caracteristiques}
		/>
		<div>
			<button type="submit" class="btn btn-primary m-4">Modifier</button>
			<a href="/ma-cave" class="btn btn-secondary m-4">Annuler</a>
		</div>
	</form>
</div>
