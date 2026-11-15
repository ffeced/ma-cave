import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { vinInclude } from '#lib/model/vin.js';

export const load: PageServerLoad = async ({ locals }) => {
	const user = checkConnection(locals);

	return {
		vins: await db.vin.findMany({
			where: { userId: user.id },
			include: vinInclude,
			orderBy: [{ domaine: { nom: 'asc' } }, { cuvee: 'asc' }]
		})
	};
};
