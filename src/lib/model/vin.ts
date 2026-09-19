import type { Prisma } from '../../generated/client';

// Shape of a Vin as loaded in +page.server.ts, with its relations included.
export type VinWithRelations = Prisma.VinGetPayload<{
	include: {
		domaine: { select: { id: true; nom: true } };
		vignoble: { select: { nom: true } };
		appelation: { select: { nom: true } };
		bouteilles: true;
	};
}>;
