/** Code partagé entre le serveur et la page du sommelier. */
import type { Role } from '../generated/enums';

/** Rôles qui ont accès au sommelier. */
export const SOMMELIER_ROLES = ['PREMIUM', 'ADMIN'] as const satisfies readonly Role[];

export function canUseSommelier(user: { role: Role } | null): boolean {
	return user !== null && (SOMMELIER_ROLES as readonly Role[]).includes(user.role);
}

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

/** Événements envoyés au navigateur, un objet JSON par ligne. */
export type ChatEvent =
	| { type: 'text'; text: string }
	| { type: 'end'; status: 'complete' | 'truncated' }
	| { type: 'error'; message: string };

export type ReplySegment =
	| { type: 'text'; text: string }
	| { type: 'vin'; id: number; label: string }
	| { type: 'unknown-vin' };

const VIN_REFERENCE = /\[vin:(\d+)\]/g;
// Référence en cours de réception à la fin du flux, à ne pas afficher telle quelle.
const PARTIAL_REFERENCE = /\[(?:v(?:i(?:n(?::\d*)?)?)?)?$/;

/**
 * Découpe une réponse en texte et en références `[vin:ID]`.
 * Le nom affiché vient toujours de `labels` (donc de la base) : un identifiant
 * absent de la cave ne peut pas devenir un lien.
 */
export function parseReply(text: string, labels: ReadonlyMap<number, string>): ReplySegment[] {
	const visible = text.replace(PARTIAL_REFERENCE, '');
	const segments: ReplySegment[] = [];
	let position = 0;

	for (const match of visible.matchAll(VIN_REFERENCE)) {
		if (match.index > position) {
			segments.push({ type: 'text', text: visible.slice(position, match.index) });
		}
		const id = Number(match[1]);
		const label = labels.get(id);
		segments.push(label === undefined ? { type: 'unknown-vin' } : { type: 'vin', id, label });
		position = match.index + match[0].length;
	}
	if (position < visible.length) {
		segments.push({ type: 'text', text: visible.slice(position) });
	}
	return segments;
}

/** Nom d'un vin tel qu'il apparaît dans les liens du chat. */
export function vinLabel(vin: { cuvee: string; domaine: { nom: string } }): string {
	return `${vin.domaine.nom} – ${vin.cuvee}`;
}
