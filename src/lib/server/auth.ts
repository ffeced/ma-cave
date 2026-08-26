import crypto from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { db } from '$lib/db.server';

export const SESSION_COOKIE_NAME = 'session_token';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 jours

function generateSessionToken(): string {
	return crypto.randomBytes(32).toString('hex');
}

/** Crée une session en base et pose le cookie associé (httpOnly, secure, sameSite). */
export async function createSession(userId: number, cookies: Cookies) {
	const token = generateSessionToken();
	const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

	await db.session.create({ data: { token, userId, expiresAt } });

	cookies.set(SESSION_COOKIE_NAME, token, {
		path: '/',
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		expires: expiresAt
	});
}

/** Vérifie un token de session en base et retourne l'utilisateur associé, ou null si invalide/expiré. */
export async function validateSessionToken(
	token: string | undefined
): Promise<{ id: number; email: string } | null> {
	if (!token) return null;

	const session = await db.session.findUnique({
		where: { token },
		include: { user: { select: { id: true, email: true } } }
	});

	if (!session) return null;

	if (session.expiresAt < new Date()) {
		await db.session.delete({ where: { token } }).catch(() => {});
		return null;
	}

	return session.user;
}

/** Supprime la session en base (déconnexion / révocation). */
export async function invalidateSession(token: string | undefined) {
	if (!token) return;
	await db.session.delete({ where: { token } }).catch(() => {});
}

export function clearSessionCookie(cookies: Cookies) {
	cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
}
