import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { fail, redirect } from '@sveltejs/kit';
import { ValidationError, parseQuantite } from '#lib/service/validation.js';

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
		let quantite: number;
		try {
			quantite = parseQuantite(data);
		} catch (e) {
			if (e instanceof ValidationError) return fail(400, { error: e.message });
			throw e;
		}

		// Vérifie que la bouteille appartient bien à un vin de l'utilisateur connecté.
		await db.bouteille.findUniqueOrThrow({
			where: { id: +params.bouteilleId, vin: { userId: user.id } }
		});

		await db.bouteille.update({ where: { id: +params.bouteilleId }, data: { quantite } });

		redirect(302, '/ma-cave/vin/' + params.id);
	}
};
