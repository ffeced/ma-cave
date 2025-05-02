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
        const domaine = data.get('domaine') as string;
        const region = data.get('region') as string;
        const cuvee = data.get('cuvee') as string;

        const appelation = data.get('appelation') as string;
        const millesime = data.get('millesime') as string;
        const quantite = data.get('quantite') as string;
        const commentaire = data.get('commentaire') as string;

        let monDomaine = await db.domaine.findFirst({
            where: {
                nom: domaine
            }
        });

        if (!monDomaine) {
            monDomaine = await db.domaine.create({
                data: {
                    nom: domaine,
                },
            });
        }
        let maRegion = null;

        if (region) {
            maRegion = await db.region.findFirst({
                where: {
                    nom: region,
                }
            });
        }
        await db.vin.create({
            data: {
                couleur: couleur,
                cuvee: cuvee,
                appelation: appelation,
                millesime: +millesime,
                quantite: +quantite,
                commentaire: commentaire,
                region: !maRegion ? undefined : {
                    connect: {
                        id: maRegion.id,
                    },
                },
                domaine: {
                    connect: {
                        id: monDomaine.id,
                    },
                },
            },
        });

        redirect(302, '/ma-cave');

    },
};