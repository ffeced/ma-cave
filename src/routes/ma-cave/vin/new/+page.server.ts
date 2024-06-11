import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";
import { redirect } from "@sveltejs/kit";

export const load: PageServerLoad = async ({ cookies }) => {
    checkConnection(cookies);
}

export const actions = {
    create: async ({ request }) => {
        const data = await request.formData();
        const couleur = data.get('couleur') as string;
        //     const domaine = data.get('domaine') as string;
        //   const region = data.get('region') as string;
        const cuvee = data.get('cuvee') as string;

        const appelation = data.get('appelation') as string;
        const millesime = data.get('millesime') as string;
        const quantite = data.get('quantite') as string;
        const commentaire = data.get('commentaire') as string;

        await db.vin.create({
            data: {
                couleur: couleur,
                domaineId: 1,
                cuvee: cuvee,
                appelation: appelation,
                millesime: +millesime,
                quantite: +quantite,
                commentaire: commentaire,
            },
        });

        redirect(302, '/ma-cave');

    },
};