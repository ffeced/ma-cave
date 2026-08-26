import { redirect } from '@sveltejs/kit';

/** Bloque l'accès si l'utilisateur n'est pas authentifié (session valide). */
export function checkConnection(locals: App.Locals) {
	if (!locals.user) {
		redirect(302, '/login');
	}
	return locals.user;
}
