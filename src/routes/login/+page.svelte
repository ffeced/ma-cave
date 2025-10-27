<div class="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
	<form class="space-y-6 w-full" method="POST" action="?/login">
		<fieldset class="fieldset w-xs bg-base-200 border border-base-300 p-4 rounded-box w-full">
			<legend class="fieldset-legend">Accéder à mon compte</legend>

			<label for="email" class="fieldset-label">Adresse mail</label>
			<input id="email" name="email" type="email" class="input" placeholder="Adresse mail" />

			<label for="password" class="fieldset-label">Mot de passe</label>
			<input id="password" name="password" type="password" class="input" placeholder="Password" />

			<button type="submit" class="btn btn-primary mt-4">Login</button>
		</fieldset>
	</form>
</div>
