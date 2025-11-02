import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";
import { redirect } from "@sveltejs/kit";
import { getFormData } from "$lib/service/form.service";

export const load: PageServerLoad = async ({ cookies }) => {
    checkConnection(cookies);

    const userId = cookies.get('userId') || '';

    return {
        vignobles: await db.vignoble.findMany(),
        domaines: await db.domaine.findMany({
            where: {
                userId: +userId
            }
        }),
        appelation: await db.appelation.findMany(),
    };
}


export const actions = {
    create: async ({ request, cookies }) => {
        const userId = cookies.get('userId') || '';

        const vin = await db.vin.create({ data: await getFormData(request, +userId) });

        redirect(302, '/ma-cave/vin/' + vin.id);

    },
};