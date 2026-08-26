import type { PageServerLoad } from './$types';
import { checkConnection } from '$lib/guard';
import { db } from '$lib/db.server';
import { redirect } from '@sveltejs/kit';
import { getFormData } from '$lib/service/form.service';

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
			appelation: { select: { nom: true } }
		}
	});

	const vignobles$ = db.vignoble.findMany();
	const domaines$ = db.domaine.findMany({ where: { userId: user.id } });
	const appelations$ = db.appelation.findMany();

	const [vin, vignobles, domaines, appelations] = await Promise.all([
		vin$,
		vignobles$,
		domaines$,
		appelations$
	]);

	return {
		vin,
		vignobles,
		domaines,
		appelations
	};
};

export const actions = {
	update: async ({ request, locals, params }) => {
		const user = checkConnection(locals);

		// Vérifie que le vin appartient bien à l'utilisateur connecté avant de le modifier.
		await db.vin.findUniqueOrThrow({ where: { id: +params.id, userId: user.id } });

		const vin = await db.vin.update({
			where: {
				id: +params.id
			},
			data: await getFormData(request, user.id)
		});

		redirect(302, '/ma-cave/vin/' + vin.id);
	}
};
