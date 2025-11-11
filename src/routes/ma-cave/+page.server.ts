import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";


export const load: PageServerLoad = async ({ cookies }) => {
    checkConnection(cookies);

    const userId = cookies.get('userId') || '';

    return {
        vins: await db.vin.findMany({
            where: {
                userId: +userId,
            },
            include: {
                domaine: { select: { nom: true } },
                vignoble: { select: { nom: true } },
                appelation: { select: { nom: true } },
                bouteilles: true,
            },
        }),
    };
} 