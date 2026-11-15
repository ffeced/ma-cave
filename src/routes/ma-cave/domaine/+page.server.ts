import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';

export const load: PageServerLoad = async ({ locals }) => {
	const user = checkConnection(locals);
	const domaines = await db.domaine.findMany({
		where: { userId: user.id },
		select: {
			id: true,
			nom: true,
			ville: true,
			pays: true,
			logoUrl: true,
			Vin: { where: { userId: user.id }, select: { bouteilles: { select: { quantite: true } } } }
		},
		orderBy: { nom: 'asc' }
	});
	return {
		domaines: domaines.map(({ Vin, ...domaine }) => ({
			...domaine,
			vins: Vin.length,
			bouteilles: Vin.flatMap((vin) => vin.bouteilles).reduce((sum, b) => sum + b.quantite, 0)
		}))
	};
};
