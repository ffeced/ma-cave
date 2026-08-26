import type { PageServerLoad } from './$types';
import { checkConnection } from '$lib/guard';

export const load: PageServerLoad = async ({ locals }) => {
	const user = checkConnection(locals);

	return {
		connectedUser: user.email
	};
};
