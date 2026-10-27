import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { SESSION_COOKIE_NAME, invalidateSession, clearSessionCookie } from '#lib/server/auth.js';

// POST uniquement : un simple lien ou une image ne peut pas déconnecter l'utilisateur (CSRF).
// SvelteKit vérifie déjà l'en-tête Origin sur les POST de formulaire.
export const POST: RequestHandler = async ({ cookies }) => {
	await invalidateSession(cookies.get(SESSION_COOKIE_NAME));
	clearSessionCookie(cookies);
	redirect(303, '/login');
};
