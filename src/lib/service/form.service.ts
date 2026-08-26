import { put } from '@vercel/blob';
import type { Prisma } from '../../generated/client';

export interface VinFormResult {
	vinData: Prisma.VinCreateInput;
	caracteristiqueIds: number[];
}

export async function getFormData(request: Request, userId: number): Promise<VinFormResult> {
	const data = await request.formData();
	const couleur = data.get('couleur') as string;
	const domaine = data.get('domaine') as string;
	const vignoble = data.get('vignoble') as string;
	const cuvee = data.get('cuvee') as string;

	const appelation = data.get('appelation') as string;
	const commentaire = data.get('commentaire') as string;
	const avatar = data.get('avatar') as File | null;
	const caracteristiqueIds = data
		.getAll('caracteristiques')
		.map((value) => Number(value))
		.filter((id) => !Number.isNaN(id));

	let avatarUrl = undefined;
	if (avatar && avatar instanceof File && avatar.size > 0) {
		const buffer = await avatar.arrayBuffer();
		const remoteFile = await put(`avatars/${avatar.name}`, buffer, {
			access: 'public',
			addRandomSuffix: true
		});
		avatarUrl = remoteFile.url;
	}

	const vinData: Prisma.VinCreateInput = {
		couleur: couleur,
		cuvee: cuvee,
		appelation: !appelation
			? undefined
			: {
					connectOrCreate: {
						where: { nom: appelation },
						create: { nom: appelation }
					}
				},
		commentaire: commentaire,
		vignoble: !vignoble
			? undefined
			: {
					connectOrCreate: {
						where: { nom: vignoble },
						create: { nom: vignoble }
					}
				},
		// user and domaine are required relations: userId always comes from the caller,
		// and domaine must be provided in the form.
		user: {
			connect: {
				id: userId
			}
		},
		imgUrl: avatarUrl,
		domaine: (() => {
			if (!domaine) {
				throw new Error('Le domaine est requis');
			}
			return {
				connectOrCreate: {
					where: { nom: domaine, userId: userId },
					create: { nom: domaine, userId: userId }
				}
			};
		})()
	};

	return { vinData, caracteristiqueIds };
}
