import { put } from '@vercel/blob';

export async function getFormData(request: Request, userId: number): Promise<Prisma.VinCreateInput> {
    const data = await request.formData();
    const couleur = data.get('couleur') as string;
    const domaine = data.get('domaine') as string;
    const vignoble = data.get('vignoble') as string;
    const cuvee = data.get('cuvee') as string;

    const appelation = data.get('appelation') as string;
    const millesime = data.get('millesime') as string;
    const quantite = data.get('quantite') as string;
    const commentaire = data.get('commentaire') as string;
    const avatar = data.get('avatar') as File | null;

    let avatarUrl = undefined;
    if (avatar && avatar instanceof File && avatar.size > 0) {

        const buffer = await avatar.arrayBuffer();
        const remoteFile = await put(`avatars/${avatar.name}`, buffer, {
            access: 'public',
            addRandomSuffix: true,
        });
        avatarUrl = remoteFile.url;
    }

    return {
        couleur: couleur,
        cuvee: cuvee,
        appelation: !appelation ? undefined : {
            connectOrCreate: {
                where: { nom: appelation },
                create: { nom: appelation },
            },
        },
        millesime: +millesime,
        quantite: +quantite,
        commentaire: commentaire,
        vignoble: !vignoble ? undefined : {
            connectOrCreate: {
                where: { nom: vignoble },
                create: { nom: vignoble },
            },
        },
        user: !userId ? undefined : {
            connect: {
                id: +userId,
            },
        },
        imgUrl: avatarUrl,
        domaine: !domaine ? undefined : {
            connectOrCreate: {
                where: { nom: domaine, userId: userId },
                create: { nom: domaine, userId: userId },
            },
        },
    };
}