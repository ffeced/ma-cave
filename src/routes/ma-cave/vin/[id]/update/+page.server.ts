import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { redirect } from '@sveltejs/kit';
import { getFormData } from '#lib/service/form.service.js';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = checkConnection(locals);

	const vin$ = db.vin.findUnique({
		where: {
			id: +params.id,
			userId: user.id
		},
		include: {
			domaine: { select: { nom: true } },
			vignoble: { select: { nom: true } },
			appelation: { select: { nom: true } },
			caracteristiques: true
		}
	});

	const vignobles$ = db.vignoble.findMany();
	const domaines$ = db.domaine.findMany({ where: { userId: user.id } });
	const appelations$ = db.appelation.findMany();
	const caracteristiques$ = db.caracteristique.findMany({ orderBy: { nom: 'asc' } });

	const [vin, vignobles, domaines, appelations, caracteristiques] = await Promise.all([
		vin$,
		vignobles$,
		domaines$,
		appelations$,
		caracteristiques$
	]);

	return {
		vin,
		vignobles,
		domaines,
		appelations,
		caracteristiques
	};
};

export const actions = {
	update: async ({ request, locals, params }) => {
		const user = checkConnection(locals);

		// Vérifie que le vin appartient bien à l'utilisateur connecté avant de le modifier.
		await db.vin.findUniqueOrThrow({ where: { id: +params.id, userId: user.id } });

		const { vinData, caracteristiqueIds } = await getFormData(request, user.id);
		const vin = await db.vin.update({
			where: {
				id: +params.id
			},
			data: {
				...vinData,
				// `set` remplace entièrement les caractéristiques liées (contrairement à `connect`
				// qui ne fait qu'ajouter), pour refléter les cases décochées par l'utilisateur.
				caracteristiques: { set: caracteristiqueIds.map((id) => ({ id })) }
			}
		});

		redirect(302, '/ma-cave/vin/' + vin.id);
	}
};
