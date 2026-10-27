import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const user = checkConnection(locals);

	return {
		vins: await db.vin.findMany({
			where: {
				userId: user.id
			},
			include: {
				domaine: { select: { nom: true } },
				vignoble: { select: { nom: true } },
				appelation: { select: { nom: true } },
				bouteilles: true
			}
		})
	};
};
