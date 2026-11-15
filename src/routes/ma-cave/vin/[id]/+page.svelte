<script lang="ts">
	import VinFiche from '#lib/components/VinFiche.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="px-3 sm:px-6 py-5 flex flex-col gap-3 items-center">
	<a
		href="/ma-cave"
		class="link link-hover self-start sm:self-center sm:w-full sm:max-w-xl opacity-70"
	>
		<i class="fa-solid fa-chevron-left text-xs"></i> Cave
	</a>
	<div class="w-full max-w-xl bg-base-100 rounded-box shadow-sm overflow-hidden">
		<VinFiche vin={data.vin} />
	</div>
</div>
