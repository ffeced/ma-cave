<script lang="ts">
	import type { PageData } from './$types';
    import VinForm from '$lib/components/VinForm.svelte';


	let { data }: { data: PageData } = $props();
</script>
<h1>{data?.vins?.appelation}</h1>
<div class="flex flex-col items-center justify-center">
	<form method="POST" action="?/update">
		<VinForm />
	</form>
</div>