import { put } from '@vercel/blob';
import { error } from '@sveltejs/kit';
import sharp from 'sharp';
import type { Prisma } from '../../generated/client';
import { ValidationError, parseVinFields, safeFileBaseName } from './validation';

const AVATAR_MAX_DIMENSION = 1024;
const AVATAR_WEBP_QUALITY = 80;

export interface VinFormResult {
	vinData: Prisma.VinCreateInput;
	caracteristiqueIds: number[];
}

export const AVATAR_MAX_BYTES = 4 * 1024 * 1024; // sous la limite de 4,5 Mo des requêtes Vercel
const AVATAR_FORMATS = ['jpeg', 'png', 'webp', 'gif', 'avif', 'heif'];

/** Valide l'image (taille, format réel décodé par sharp), la redimensionne et l'envoie sur le blob. */
export async function uploadImage(avatar: File, folder = 'avatars'): Promise<string> {
	if (avatar.size > AVATAR_MAX_BYTES) {
		throw new ValidationError("L'image est trop volumineuse (4 Mo max).");
	}
	const buffer = Buffer.from(await avatar.arrayBuffer());
	let compressedBuffer: Buffer;
	try {
		const format = (await sharp(buffer).metadata()).format;
		if (!format || !AVATAR_FORMATS.includes(format)) throw new Error('format');
		compressedBuffer = await sharp(buffer)
			.resize({
				width: AVATAR_MAX_DIMENSION,
				height: AVATAR_MAX_DIMENSION,
				fit: 'inside',
				withoutEnlargement: true
			})
			.webp({ quality: AVATAR_WEBP_QUALITY })
			.toBuffer();
	} catch {
		throw new ValidationError("Le fichier n'est pas une image valide.");
	}
	const remoteFile = await put(
		`${folder}/${safeFileBaseName(avatar.name)}.webp`,
		compressedBuffer,
		{
			access: 'public',
			addRandomSuffix: true,
			contentType: 'image/webp'
		}
	);
	return remoteFile.url;
}

export async function getFormData(request: Request, userId: number): Promise<VinFormResult> {
	const data = await request.formData();
	let fields: ReturnType<typeof parseVinFields>;
	let avatarUrl: string | undefined;
	try {
		fields = parseVinFields(data);
		const avatar = data.get('avatar');
		if (avatar instanceof File && avatar.size > 0) {
			avatarUrl = await uploadImage(avatar);
		}
	} catch (e) {
		if (e instanceof ValidationError) error(400, e.message);
		throw e;
	}
	const { couleur, domaine, vignoble, cuvee, appelation, commentaire, caracteristiqueIds } = fields;

	const vinData: Prisma.VinCreateInput = {
		couleur,
		cuvee,
		appelation: !appelation
			? undefined
			: {
					connectOrCreate: {
						where: { nom: appelation },
						create: { nom: appelation }
					}
				},
		commentaire,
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
		domaine: {
			connectOrCreate: {
				where: { nom: domaine, userId: userId },
				create: { nom: domaine, userId: userId }
			}
		}
	};

	return { vinData, caracteristiqueIds };
}
