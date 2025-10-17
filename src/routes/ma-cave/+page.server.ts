import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";


export const load: PageServerLoad = async ({ cookies }) => {
    checkConnection(cookies);

    return {
        vins: await db.vin.findMany({
            include: {
                domaine: true,
                appelation: true,
                vignoble: true,
            }
        }),
    };
} 