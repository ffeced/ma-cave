<script lang="ts">
	import Waiting from '#lib/components/Waiting.svelte';
	import '../app.css';
	import '@fortawesome/fontawesome-free/css/all.min.css';
	import { showWaiting, hideWaiting } from '#lib/stores/waiting.js';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { applyStoredTheme } from '#lib/stores/theme.js';
	import { onMount } from 'svelte';

	let { children, data } = $props();

	onMount(() => {
		applyStoredTheme();
	});

	beforeNavigate(() => {
		showWaiting();
	});
	afterNavigate(() => {
		hideWaiting();
	});
</script>

<Waiting />
<svelte:head>
	<title>Ma Cave</title>
	<link rel="icon" type="image/svg+xml" href="/wine-bottle-solid-full.svg" />
</svelte:head>
<div class="min-h-screen flex flex-col items-center bg-base-100">
	<div class="w-full max-w-7xl mx-auto">
		<div class="navbar bg-base-100 max-w-6xl">
			<div class="flex-1">
				<a href="/ma-cave" class="btn btn-ghost text-xl">Ma cave</a>
			</div>
			<div class="flex-none">
				{#if data.canUseSommelier}
					<a
						href="/ma-cave/sommelier"
						aria-label="Sommelier"
						class="btn btn-ghost btn-circle avatar"
					>
						<i class="fa-regular fa-comment-dots text-xl"></i>
					</a>
				{/if}
				<a href="/ma-cave/vin/new" aria-label="New" class="btn btn-ghost btn-circle avatar">
					<i class="fa-regular fa-plus text-xl"></i>
				</a>
				<div class="dropdown dropdown-end">
					<div tabindex="0" role="button" class="btn btn-ghost btn-circle avatar">
						<i class="fa-regular fa-user text-xl"></i>
					</div>
					<ul
						class="menu menu-sm dropdown-content mt-3 z-1 p-2 shadow-sm bg-base-100 rounded-box w-52"
					>
						<li><a href="/settings" aria-label="Settings">Settings</a></li>
						<li>
							<form method="POST" action="/logout" data-sveltekit-reload class="p-0">
								<button type="submit" class="w-full text-left px-3 py-1.5" aria-label="Logout">
									Logout
								</button>
							</form>
						</li>
					</ul>
				</div>
			</div>
		</div>
	</div>

	<div class="w-full max-w-7xl mx-auto flex flex-col justify-center">
		{@render children?.()}
	</div>
</div>
