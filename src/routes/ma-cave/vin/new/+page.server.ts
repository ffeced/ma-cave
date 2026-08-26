import type { PageServerLoad } from './$types';
import { checkConnection } from '$lib/guard';
import { db } from '$lib/db.server';
import { redirect } from '@sveltejs/kit';
import { getFormData } from '$lib/service/form.service';

export const load: PageServerLoad = async ({ locals }) => {
	checkConnection(locals);

	const userId = locals.user!.id;

	const vignobles$ = db.vignoble.findMany();
	const domaines$ = db.domaine.findMany({ where: { userId } });
	const appelations$ = db.appelation.findMany();

	const [vignobles, domaines, appelations] = await Promise.all([
		vignobles$,
		domaines$,
		appelations$
	]);

	return {
		vignobles,
		domaines,
		appelations
	};
};

export const actions = {
	create: async ({ request, locals }) => {
		const user = checkConnection(locals);

		const vin = await db.vin.create({ data: await getFormData(request, user.id) });

		redirect(302, '/ma-cave/vin/' + vin.id);
	}
};
