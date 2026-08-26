import type { PageServerLoad } from './$types';
import { checkConnection } from '$lib/guard';
import { db } from '$lib/db.server';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = checkConnection(locals);
	return {
		bouteille: await db.bouteille
			.findUniqueOrThrow({
				where: {
					id: +params.bouteilleId,
					vin: { userId: user.id }
				},
				include: {
					vin: {
						select: {
							id: true,
							cuvee: true,
							imgUrl: true,
							domaine: { select: { nom: true } } // récupère seulement le nom du domaine
						}
					}
				}
			})
			.catch(() => {
				redirect(302, '/ma-cave');
			})
	};
};

export const actions = {
	update: async ({ request, locals, params }) => {
		const user = checkConnection(locals);
		const data = await request.formData();
		const quantite = Number(data.get('quantite'));

		// Vérifie que la bouteille appartient bien à un vin de l'utilisateur connecté.
		await db.bouteille.findUniqueOrThrow({
			where: { id: +params.bouteilleId, vin: { userId: user.id } }
		});

		await db.bouteille.update({ where: { id: +params.bouteilleId }, data: { quantite } });

		redirect(302, '/ma-cave/vin/' + params.id);
	}
};
