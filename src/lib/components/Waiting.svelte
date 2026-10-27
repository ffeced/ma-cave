<script lang="ts">
	import { waiting } from '#lib/stores/waiting.js';
	import { onDestroy } from 'svelte';

	let modal: HTMLDialogElement;
	const unsub = waiting.subscribe((v) => (v ? modal?.showModal() : modal?.close()));
	onDestroy(() => unsub());
</script>

<dialog bind:this={modal} class="modal">
	<div class="modal-box flex items-center justify-center py-8 min-h-[10rem]">
		<span class="loading loading-spinner loading-xl"></span>
	</div>
</dialog>
