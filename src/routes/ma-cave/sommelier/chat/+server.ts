import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createChatStream, loadCave, parseChatMessages } from '#lib/server/sommelier.js';
import { canUseSommelier } from '#lib/sommelier.js';

export const POST: RequestHandler = async ({ locals, request }) => {
	// Pas de redirection vers /login : l'appelant est un fetch, pas une navigation.
	if (!locals.user) error(401, 'Session expirée, reconnecte-toi.');
	if (!canUseSommelier(locals.user)) error(403, 'Le sommelier est réservé aux comptes premium.');

	const messages = parseChatMessages(await request.json().catch(() => null));
	if (!messages) error(400, 'Conversation invalide.');

	// Lu à chaque requête : le .env est chargé par dotenv dans db.server.ts, comme POSTGRES_PRISMA_URL.
	const apiKey = process.env.MISTRAL_API_KEY;
	if (!apiKey) error(503, "Le sommelier n'est pas configuré (MISTRAL_API_KEY manquante).");

	const cave = await loadCave(locals.user.id);

	return new Response(createChatStream(apiKey, cave, messages), {
		headers: {
			'Content-Type': 'application/x-ndjson; charset=utf-8',
			'Cache-Control': 'no-store'
		}
	});
};
