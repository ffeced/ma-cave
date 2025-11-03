<script lang="ts">
	import type { PageData } from './$types';

	let params: { data: PageData } = $props();
</script>

<h1>Utilisateur connecté : {params.data.connectedUser}</h1>
