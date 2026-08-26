import type { PageServerLoad } from './$types';
import { checkConnection } from '$lib/guard';
import { db } from '$lib/db.server';
import { fail, redirect } from '@sveltejs/kit';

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
					domaine: { select: { nom: true } },
					vignoble: { select: { nom: true } },
					appelation: { select: { nom: true } }
				}
			})
			.catch(() => {
				redirect(302, '/ma-cave');
			})
	};
};

export const actions = {
	create: async ({ request, locals, params }) => {
		const user = checkConnection(locals);

		// Vérifie que le vin appartient bien à l'utilisateur connecté avant d'y ajouter une bouteille.
		await db.vin.findUniqueOrThrow({ where: { id: +params.id, userId: user.id } });

		const data = await request.formData();
		const millesime = Number(data.get('millesime'));
		const quantite = Number(data.get('quantite'));
		const volume = data.get('volume') as string;
		const commentaire = data.get('commentaire') as string;

		const count = await db.bouteille.count({ where: { vinId: +params.id, millesime } });
		if (count > 0) {
			return fail(400, {
				error: 'Il existe déjà des bouteilles de ce millésime.',
				values: { millesime, quantite }
			});
		}
		const vin = await db.bouteille.create({
			data: { millesime, quantite, volume, commentaire, vinId: +params.id }
		});

		redirect(302, '/ma-cave/vin/' + params.id);
	}
};
