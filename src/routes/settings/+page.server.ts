import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";

export const load: PageServerLoad = async ({ cookies }) => {
    checkConnection(cookies);

    return {
        connectedUser: cookies.get('sessionId'),
    };
} 