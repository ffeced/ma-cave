import type { Actions, PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { vinInclude } from '#lib/model/vin.js';
import { fail, redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = checkConnection(locals);
	return {
		vin: await db.vin
			.findUniqueOrThrow({
				where: { id: +params.id, userId: user.id },
				include: vinInclude
			})
			.catch(() => {
				redirect(302, '/ma-cave');
			})
	};
};

export const actions: Actions = {
	/** Retire une bouteille d'un millésime (jamais en dessous de zéro). */
	boire: async ({ request, locals, params }) => {
		const user = checkConnection(locals);
		const bouteilleId = Number((await request.formData()).get('bouteilleId'));
		if (!Number.isInteger(bouteilleId)) return fail(400, { error: 'Millésime inconnu.' });

		// Un seul update conditionnel : appartenance au vin et à l'utilisateur, stock positif.
		const { count } = await db.bouteille.updateMany({
			where: { id: bouteilleId, vinId: +params.id, vin: { userId: user.id }, quantite: { gt: 0 } },
			data: { quantite: { decrement: 1 } }
		});
		if (count === 0) return fail(409, { error: 'Plus de bouteille à boire pour ce millésime.' });
		return { bu: bouteilleId };
	}
};
