import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ cookies }) => {
    cookies.delete('sessionId', { path: '/' });
    redirect(302, "/login");
}; 