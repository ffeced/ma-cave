import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ cookies }) => {
    if (!cookies.get('sessionId')) {
        redirect(301, '/login')
    }
    return {
        conectedUser: cookies.get('sessionId'),
    };
} 