import { db } from '#lib/db.server.js';

const WINDOW_MS = 1000 * 60 * 15; // fenêtre glissante de 15 minutes
const MAX_FAILURES_PER_EMAIL = 5;
const MAX_FAILURES_PER_IP = 20;

const emailKey = (email: string) => `email:${email.trim().toLowerCase()}`;
const ipKey = (ip: string) => `ip:${ip}`;

function countFailures(key: string) {
	return db.loginAttempt.count({
		where: { key, createdAt: { gt: new Date(Date.now() - WINDOW_MS) } }
	});
}

/** Vrai si trop d'échecs récents pour cet email ou cette IP. */
export async function isLoginBlocked(email: string, ip: string): Promise<boolean> {
	const [byEmail, byIp] = await Promise.all([
		countFailures(emailKey(email)),
		countFailures(ipKey(ip))
	]);
	return byEmail >= MAX_FAILURES_PER_EMAIL || byIp >= MAX_FAILURES_PER_IP;
}

/** Enregistre un échec de connexion et purge les entrées hors fenêtre. */
export async function recordLoginFailure(email: string, ip: string) {
	await db.loginAttempt.createMany({
		data: [{ key: emailKey(email) }, { key: ipKey(ip) }]
	});
	await db.loginAttempt.deleteMany({
		where: { createdAt: { lt: new Date(Date.now() - WINDOW_MS) } }
	});
}

/** Remet à zéro le compteur de l'email après une connexion réussie. */
export async function clearLoginFailures(email: string) {
	await db.loginAttempt.deleteMany({ where: { key: emailKey(email) } });
}
