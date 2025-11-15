import type { PageServerLoad } from './$types';
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";
import { redirect } from '@sveltejs/kit';


export const load: PageServerLoad = async ({ cookies, params }) => {
    checkConnection(cookies);
    return {
        vins: await db.vin.findUniqueOrThrow({
            where: {
                id: +params.id,
            },
            include: {
                domaine: { select: { nom: true } },
                vignoble: { select: { nom: true } },
                appelation: { select: { nom: true } },
                bouteilles: true,
            }
        }).catch(() => { redirect(302, '/ma-cave'); }),
    };
}
