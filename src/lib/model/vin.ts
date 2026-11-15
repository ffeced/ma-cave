import type { Prisma } from '../../generated/client';

/** Relations chargées pour la cave et la fiche vin. */
export const vinInclude = {
	domaine: { select: { id: true, nom: true } },
	vignoble: { select: { nom: true } },
	appelation: { select: { nom: true } },
	bouteilles: { orderBy: { millesime: 'asc' } },
	caracteristiques: { orderBy: { nom: 'asc' } }
} satisfies Prisma.VinInclude;

export type VinWithRelations = Prisma.VinGetPayload<{ include: typeof vinInclude }>;

/** Nombre de bouteilles en cave, tous millésimes confondus. */
export const stock = (vin: { bouteilles: { quantite: number }[] }) =>
	vin.bouteilles.reduce((total, bouteille) => total + bouteille.quantite, 0);

// Classes écrites en entier pour que Tailwind les détecte.
const DOTS: Record<string, string> = {
	Rouge: 'bg-[#8e1b2c]',
	Blanc: 'bg-[#cfb74e]',
	Rosé: 'bg-[#e3929b]'
};

/** Pastille de couleur du vin. */
export const couleurDot = (couleur: string) => DOTS[couleur] ?? 'bg-base-content/30';
