import type { Actions, PageServerLoad } from './$types';
import { checkRole } from '#lib/guard.js';
import { db } from '#lib/db.server.js';
import { error, fail, redirect } from '@sveltejs/kit';
import { ValidationError, parseDomaineFields } from '#lib/service/validation.js';
import { uploadImage } from '#lib/service/form.service.js';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = checkRole(locals, 'ADMIN');
	const domaine = await db.domaine.findUnique({ where: { id: +params.id, userId: user.id } });
	if (!domaine) redirect(302, '/ma-cave');
	return { domaine };
};

export const actions: Actions = {
	update: async ({ request, locals, params }) => {
		const user = checkRole(locals, 'ADMIN');

		// Vérifie que le domaine appartient bien à l'utilisateur connecté avant de le modifier.
		const domaine = await db.domaine.findUnique({ where: { id: +params.id, userId: user.id } });
		if (!domaine) error(404, 'Domaine introuvable');

		let fields: ReturnType<typeof parseDomaineFields>;
		let logoUrl: string | null | undefined;
		try {
			const data = await request.formData();
			fields = parseDomaineFields(data);
			const logo = data.get('logo');
			if (logo instanceof File && logo.size > 0) {
				logoUrl = await uploadImage(logo, 'logos');
			} else if (data.get('supprimerLogo') === 'on') {
				logoUrl = null;
			}
		} catch (e) {
			if (e instanceof ValidationError) return fail(400, { message: e.message });
			throw e;
		}

		await db.domaine.update({ where: { id: domaine.id }, data: { ...fields, logoUrl } });
		redirect(302, '/ma-cave/domaine/' + domaine.id);
	}
};
