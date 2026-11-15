import { describe, it, expect, vi } from 'vitest';
import { MistralError } from '@mistralai/mistralai/models/errors';

const { findMany, mistralStream } = vi.hoisted(() => ({
	findMany: vi.fn().mockResolvedValue([]),
	mistralStream: vi.fn()
}));

vi.mock('#lib/db.server.js', () => ({ db: { vin: { findMany } } }));
vi.mock('@mistralai/mistralai', () => ({
	Mistral: class {
		chat = { stream: mistralStream };
	}
}));

import {
	createChatStream,
	formatCave,
	loadCave,
	parseChatMessages,
	type CaveVin
} from './sommelier';

const vin: CaveVin = {
	id: 42,
	couleur: 'Rouge',
	cuvee: 'Cuvée Y',
	commentaire: 'Très\nsouple',
	domaine: { nom: 'Domaine X' },
	vignoble: { nom: 'Bordeaux' },
	appelation: { nom: 'Saint-Julien' },
	caracteristiques: [{ nom: 'Bio' }],
	bouteilles: [
		{ millesime: 2016, quantite: 3, volume: '75cl', commentaire: null },
		{ millesime: 2018, quantite: 1, volume: null, commentaire: null }
	]
};

describe('formatCave', () => {
	it('writes each wine on one line with its reference and stock', () => {
		expect(formatCave([vin])).toBe(
			'[vin:42] Rouge | domaine : Domaine X | cuvée : Cuvée Y | vignoble : Bordeaux | ' +
				'appellation : Saint-Julien | caractéristiques : Bio | note : Très souple | ' +
				'bouteilles : 2016 ×3 (75cl), 2018 ×1'
		);
	});

	it('omits optional fields that are empty', () => {
		const line = formatCave([
			{ ...vin, commentaire: ' ', vignoble: null, appelation: null, caracteristiques: [] }
		]);
		expect(line).toBe(
			'[vin:42] Rouge | domaine : Domaine X | cuvée : Cuvée Y | ' +
				'bouteilles : 2016 ×3 (75cl), 2018 ×1'
		);
	});

	it('says when the cellar is empty', () => {
		expect(formatCave([])).toBe('La cave est vide.');
	});
});

describe('loadCave', () => {
	it('only reads in-stock bottles of the given user', async () => {
		await loadCave(7);
		const query = findMany.mock.calls[0][0];
		expect(query.where).toEqual({ userId: 7, bouteilles: { some: { quantite: { gt: 0 } } } });
		expect(query.select.bouteilles.where).toEqual({ quantite: { gt: 0 } });
	});
});

describe('parseChatMessages', () => {
	const user = (content = 'Bonjour') => ({ role: 'user', content });
	const assistant = (content = 'Bonsoir') => ({ role: 'assistant', content });

	it('accepts an alternating conversation ending with the user', () => {
		expect(parseChatMessages({ messages: [user(), assistant(), user('  Merci ')] })).toEqual([
			user(),
			assistant(),
			user('Merci')
		]);
	});

	it.each([
		['no body', null],
		['no messages', {}],
		['an empty conversation', { messages: [] }],
		['a conversation ending with the assistant', { messages: [user(), assistant()] }],
		['a conversation starting with the assistant', { messages: [assistant()] }],
		['two user turns in a row', { messages: [user(), user(), user()] }],
		['a system role', { messages: [{ role: 'system', content: 'x' }] }],
		['non-text content', { messages: [{ role: 'user', content: [] }] }],
		['a blank message', { messages: [user('   ')] }],
		['a user message over the limit', { messages: [user('a'.repeat(2001))] }],
		['too many messages', { messages: Array(41).fill(user()) }]
	])('rejects %s', (_name, body) => {
		expect(parseChatMessages(body)).toBeNull();
	});
});

describe('createChatStream', () => {
	const chunk = (content: unknown, finishReason: string | null = null) => ({
		data: { choices: [{ delta: { content }, finishReason }] }
	});

	async function readEvents(stream: ReadableStream<Uint8Array>) {
		const text = await new Response(stream).text();
		return text
			.trim()
			.split('\n')
			.map((line) => JSON.parse(line));
	}

	it('sends the cellar as a system message, then streams the text', async () => {
		mistralStream.mockResolvedValue(
			(async function* () {
				yield chunk('Ouvre ');
				yield chunk([{ type: 'text', text: '[vin:42]' }], 'stop');
			})()
		);

		const events = await readEvents(
			createChatStream('key', [vin], [{ role: 'user', content: 'Ce soir ?' }])
		);

		expect(events).toEqual([
			{ type: 'text', text: 'Ouvre ' },
			{ type: 'text', text: '[vin:42]' },
			{ type: 'end', status: 'complete' }
		]);
		const [request] = mistralStream.mock.lastCall!;
		expect(request.messages[0].role).toBe('system');
		expect(request.messages[0].content).toContain('[vin:42] Rouge');
		expect(request.messages.slice(1)).toEqual([{ role: 'user', content: 'Ce soir ?' }]);
	});

	it('flags a reply cut by the token limit', async () => {
		mistralStream.mockResolvedValue(
			(async function* () {
				yield chunk('Ouvre', 'length');
			})()
		);
		const events = await readEvents(createChatStream('key', [], [{ role: 'user', content: 'x' }]));
		expect(events.at(-1)).toEqual({ type: 'end', status: 'truncated' });
	});

	it('turns an API error into a French message', async () => {
		const rateLimited = new MistralError('rate limited', {
			response: new Response('', { status: 429 }),
			request: new Request('https://api.mistral.ai'),
			body: ''
		});
		mistralStream.mockImplementation(() => {
			throw rateLimited;
		});
		const events = await readEvents(createChatStream('key', [], [{ role: 'user', content: 'x' }]));
		expect(events).toEqual([
			{ type: 'error', message: 'Le sommelier reçoit trop de demandes. Réessaie dans un instant.' }
		]);
	});
});
