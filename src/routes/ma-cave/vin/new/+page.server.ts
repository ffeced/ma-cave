import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { redirect } from '@sveltejs/kit';
import { getFormData } from '#lib/service/form.service.js';

export const load: PageServerLoad = async ({ locals }) => {
	checkConnection(locals);

	const userId = locals.user!.id;

	const vignobles$ = db.vignoble.findMany();
	const domaines$ = db.domaine.findMany({ where: { userId } });
	const appelations$ = db.appelation.findMany();
	const caracteristiques$ = db.caracteristique.findMany({ orderBy: { nom: 'asc' } });

	const [vignobles, domaines, appelations, caracteristiques] = await Promise.all([
		vignobles$,
		domaines$,
		appelations$,
		caracteristiques$
	]);

	return {
		vignobles,
		domaines,
		appelations,
		caracteristiques
	};
};

export const actions = {
	create: async ({ request, locals }) => {
		const user = checkConnection(locals);

		const { vinData, caracteristiqueIds } = await getFormData(request, user.id);
		const vin = await db.vin.create({
			data: {
				...vinData,
				caracteristiques: { connect: caracteristiqueIds.map((id) => ({ id })) }
			}
		});

		redirect(302, '/ma-cave/vin/' + vin.id);
	}
};
