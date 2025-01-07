import type { PageServerLoad } from './$types';
import { checkConnection } from "$lib/guard";


export const load: PageServerLoad = async ({ cookies, params }) => {
    checkConnection(cookies);
    return { id:params.id};
}
