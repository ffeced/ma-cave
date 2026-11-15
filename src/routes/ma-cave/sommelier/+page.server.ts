import type { PageServerLoad } from './$types';
import { checkRole } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { SOMMELIER_ROLES, vinLabel } from '#lib/sommelier.js';

export const load: PageServerLoad = async ({ locals }) => {
	const user = checkRole(locals, ...SOMMELIER_ROLES);

	const vins = await db.vin.findMany({
		where: { userId: user.id, bouteilles: { some: { quantite: { gt: 0 } } } },
		select: { id: true, cuvee: true, domaine: { select: { nom: true } } }
	});

	return { vins: vins.map((vin) => ({ id: vin.id, label: vinLabel(vin) })) };
};
