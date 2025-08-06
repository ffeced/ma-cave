import { put } from '@vercel/blob';
import { db } from "$lib/db.server";


export async function getFormData(request: Request): Promise<Prisma.VinCreateInput> {
        const data = await request.formData();
        const couleur = data.get('couleur') as string;
        const domaine = data.get('domaine') as string;
        const region = data.get('region') as string;
        const cuvee = data.get('cuvee') as string;

        const appelation = data.get('appelation') as string;
        const millesime = data.get('millesime') as string;
        const quantite = data.get('quantite') as string;
        const commentaire = data.get('commentaire') as string;
        const avatar = data.get('avatar') as File | null;

        let avatarUrl = undefined;
        if (avatar && avatar instanceof File && avatar.size > 0) {
                    console.log(avatar);

            const buffer = await avatar.arrayBuffer();
            const remoteFile = await put(`avatars/${avatar.name}`, buffer, {
                access: 'public',
            });
            avatarUrl = remoteFile.url;
        }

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
        return {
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
                imgUrl: avatarUrl,
                domaine: {
                    connect: {
                        id: monDomaine.id,
                    },
                },
        };
}