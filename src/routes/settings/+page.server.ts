import type { PageServerLoad } from './$types';
import { checkConnection } from '#lib/guard.js';

export const load: PageServerLoad = async ({ locals }) => {
	const user = checkConnection(locals);

	return {
		connectedUser: user.email
	};
};
