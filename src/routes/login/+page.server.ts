import { db } from '#lib/db.server.js';
import { fail, redirect } from '@sveltejs/kit';
import * as argon2 from 'argon2';
import { createSession } from '#lib/server/auth.js';
import { clearLoginFailures, isLoginBlocked, recordLoginFailure } from '#lib/server/rate-limit.js';

// Hash factice utilisé quand l'email n'existe pas, pour que argon2.verify()
// prenne un temps comparable et ne révèle pas si l'email est enregistré (anti timing/user-enum).
const DUMMY_HASH =
	'$argon2id$v=19$m=65536,t=3,p=4$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

export const actions = {
	login: async ({ cookies, request, getClientAddress }) => {
		const data = await request.formData();
		const email = data.get('email') as string;
		const password = data.get('password') as string;

		if (!email || !password) {
			return fail(400, { error: 'Email et mot de passe requis.' });
		}

		let ip = 'unknown';
		try {
			ip = getClientAddress();
		} catch {
			// adresse indisponible : on limite uniquement par email
		}

		if (await isLoginBlocked(email, ip)) {
			return fail(429, { error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
		}

		const user = await db.user.findUnique({ where: { email } });
		const valid = await argon2.verify(user?.password ?? DUMMY_HASH, password).catch(() => false);

		if (!user || !valid) {
			await recordLoginFailure(email, ip);
			return fail(400, { error: 'Identifiants invalides.' });
		}

		await clearLoginFailures(email);
		await createSession(user.id, cookies);
		redirect(302, '/ma-cave');
	}
};
