import type { LayoutServerLoad } from './$types';
import { canUseSommelier } from '#lib/sommelier.js';

// Seulement ce dont la barre de navigation a besoin : le rôle n'est pas exposé au navigateur.
export const load: LayoutServerLoad = ({ locals }) => ({
	canUseSommelier: canUseSommelier(locals.user)
});
