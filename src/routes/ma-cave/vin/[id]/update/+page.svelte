<script lang="ts">
	import type { PageData } from './$types';
	import VinForm from '$lib/components/VinForm.svelte';

	let { data }: { data: PageData } = $props();
</script>

<div class="flex flex-col items-center justify-center">
	<form method="POST" enctype="multipart/form-data" action="?/update">
		<VinForm
			vin={data.vin}
			vignobles={data.vignobles}
			domaines={data.domaines}
			appelations={data.appelations}
		/>
	</form>
</div>
