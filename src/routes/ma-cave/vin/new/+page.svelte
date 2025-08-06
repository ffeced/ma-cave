<script>
	import VinForm from '$lib/components/VinForm.svelte';
</script>

<div class="flex flex-col items-center justify-center">
	<form method="POST" enctype="multipart/form-data" action="?/create">
		<VinForm />
	</form>
</div>
