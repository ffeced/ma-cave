import type { PageServerLoad } from './$types';
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";
import { redirect } from "@sveltejs/kit";
import { getFormData } from "$lib/service/form.service";

export const load: PageServerLoad = async ({ cookies, params }) => {
    checkConnection(cookies);

    const userId = cookies.get('userId') || '';

    const vin$ = db.vin.findUnique({
        where: {
            id: +params.id,
        },
        include: {
            domaine: { select: { nom: true } },
            vignoble: { select: { nom: true } },
            appelation: { select: { nom: true } },
        }
    });

    const vignobles$ = db.vignoble.findMany();
    const domaines$ = db.domaine.findMany({ where: { userId: +userId } });
    const appelations$ = db.appelation.findMany();

    const [vin, vignobles, domaines, appelations] = await Promise.all([vin$, vignobles$, domaines$, appelations$]);

    return {
        vin,
        vignobles,
        domaines,
        appelations,
    };

    return {
        vin: await db.vin.findUnique({
            where: {
                id: +params.id,
            },
            include: {
                domaine: { select: { nom: true } },
                vignoble: { select: { nom: true } },
                appelation: { select: { nom: true } },
            }
        }),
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
    update: async ({ request, cookies, params }) => {
        const userId = cookies.get('userId') || '';

        const vin = await db.vin.update({
            where: {
                id: +params.id,
            },
            data: await getFormData(request, +userId)
        });

        redirect(302, '/ma-cave/vin/' + vin.id);

    },
};