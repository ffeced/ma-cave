import type { Handle } from '@sveltejs/kit/hooks';
import { SESSION_COOKIE_NAME, validateSessionToken } from '#lib/server/auth.js';

export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE_NAME);
	event.locals.user = await validateSessionToken(token);
	event.setHeaders({
		'X-Content-Type-Options': 'nosniff',
		'Referrer-Policy': 'strict-origin-when-cross-origin',
		'X-Frame-Options': 'DENY',
		'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
	});
	return resolve(event);
};
