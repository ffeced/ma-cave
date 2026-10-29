import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = checkConnection(locals);
	return {
		isAdmin: user.role === 'ADMIN',
		domaine: await db.domaine
			.findUniqueOrThrow({
				where: {
					id: +params.id,
					userId: user.id
				}
			})
			.catch(() => {
				redirect(302, '/ma-cave');
			})
	};
};
