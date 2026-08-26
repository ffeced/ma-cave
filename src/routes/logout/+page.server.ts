import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { SESSION_COOKIE_NAME, invalidateSession, clearSessionCookie } from '$lib/server/auth';

export const load: PageServerLoad = async ({ cookies }) => {
	await invalidateSession(cookies.get(SESSION_COOKIE_NAME));
	clearSessionCookie(cookies);
	redirect(302, '/login');
};
