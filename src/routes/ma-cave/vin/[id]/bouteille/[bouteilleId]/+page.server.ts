import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";
import { redirect } from "@sveltejs/kit";

export const load: PageServerLoad = async ({ cookies, params }) => {
    checkConnection(cookies);
    return {
        bouteille: await db.bouteille.findUniqueOrThrow({
            where: {
                id: +params.bouteilleId,
            },
            include: {
                vin: {
                    select: {
                        id: true,
                        cuvee: true,
                        imgUrl: true,
                        domaine: { select: { nom: true } } // récupère seulement le nom du domaine
                    }
                }
            }
        }).catch(() => { redirect(302, '/ma-cave'); }),
    };
}


export const actions = {
    update: async ({ request, cookies, params }) => {
        checkConnection(cookies);
        const data = await request.formData();
        const quantite = Number(data.get('quantite'));


        await db.bouteille.update({ where: { id: +params.bouteilleId }, data: { quantite } });

        redirect(302, '/ma-cave/vin/' + params.id);

    },
};