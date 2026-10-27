import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = checkConnection(locals);
	return {
		vins: await db.vin
			.findUniqueOrThrow({
				where: {
					id: +params.id,
					userId: user.id
				},
				include: {
					domaine: { select: { id: true, nom: true } },
					vignoble: { select: { nom: true } },
					appelation: { select: { nom: true } },
					bouteilles: true,
					caracteristiques: true
				}
			})
			.catch(() => {
				redirect(302, '/ma-cave');
			})
	};
};
