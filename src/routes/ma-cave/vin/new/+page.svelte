<script lang="ts">
	import VinForm from '$lib/components/VinForm.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="flex flex-col items-center justify-center">
	<form method="POST" enctype="multipart/form-data" action="?/create">
		<VinForm vignobles={data.vignobles} />
	</form>
</div>
