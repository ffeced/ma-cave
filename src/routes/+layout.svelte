<script lang="ts">
	import '../app.css';
</script>

<div class="navbar bg-base-100">
	<div class="flex-1">
		<a href="/" class="btn btn-ghost text-xl">Ma cave</a>
	</div>
	<div class="flex-none">
		<a href="/ma-cave/vin/new" class="btn btn-ghost btn-circle avatar">
			<div class="w-10 rounded-full">
				<i class="fa-regular fa-plus text-xl"></i>
			</div>
		</a>
		<div class="dropdown dropdown-end">
			<div tabindex="0" role="button" class="btn btn-ghost btn-circle avatar">
				<div class="w-10 rounded-full">
					<i class="fa-regular fa-user text-xl"></i>
				</div>
			</div>
			<ul
				tabindex="0"
				class="menu menu-sm dropdown-content mt-3 z-1 p-2 shadow-sm bg-base-100 rounded-box w-52"
			>
				<li><a href="/settings">Settings</a></li>
				<li><a href="/logout">Logout</a></li>
			</ul>
		</div>
	</div>
</div>

<div class="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
	<slot />
</div>
