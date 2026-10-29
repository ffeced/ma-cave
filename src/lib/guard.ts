import { error, redirect } from '@sveltejs/kit';
import type { Role } from '../generated/enums';

/** Bloque l'accès si l'utilisateur n'est pas authentifié (session valide). */
export function checkConnection(locals: App.Locals) {
	if (!locals.user) {
		redirect(302, '/login');
	}
	return locals.user;
}

/**
 * Bloque l'accès si l'utilisateur n'a pas l'un des rôles autorisés.
 * Redirige vers /login s'il n'est pas connecté, répond 403 s'il est connecté sans le bon rôle.
 * Les rôles se listent explicitement (ex. `checkRole(locals, 'ADMIN', 'PREMIUM')`) : pas de hiérarchie implicite.
 */
export function checkRole(locals: App.Locals, ...roles: Role[]) {
	const user = checkConnection(locals);
	if (!roles.includes(user.role)) {
		error(403, 'Accès refusé');
	}
	return user;
}
