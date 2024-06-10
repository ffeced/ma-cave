<script>
	import Card from '$lib/components/Card.svelte';

	export let data;
</script>

<label class="input input-bordered flex items-center gap-2">
	<input type="text" class="grow" placeholder="Search" />
	<i class="fa fa-search"></i>
</label>
<div class="flex flex-row flex-wrap">
	{#each data.vins as vin, i}
		<Card {vin}></Card>
	{/each}
</div>
