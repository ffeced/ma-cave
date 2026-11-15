import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest';

const { createChatStream, loadCave } = vi.hoisted(() => ({
	createChatStream: vi.fn(),
	loadCave: vi.fn()
}));

vi.mock('#lib/server/sommelier.js', async (importOriginal) => ({
	...(await importOriginal<typeof import('#lib/server/sommelier.js')>()),
	createChatStream,
	loadCave
}));
vi.mock('#lib/db.server.js', () => ({ db: {} }));

import { POST } from './+server';

const premium = { id: 1, role: 'PREMIUM' };

const call = (user: unknown, body: unknown = { messages: [{ role: 'user', content: 'Salut' }] }) =>
	POST({
		locals: { user },
		request: new Request('http://localhost/ma-cave/sommelier/chat', {
			method: 'POST',
			body: JSON.stringify(body)
		})
	} as never);

describe('POST /ma-cave/sommelier/chat', () => {
	afterAll(() => vi.unstubAllEnvs());

	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubEnv('MISTRAL_API_KEY', 'test-key');
		loadCave.mockResolvedValue([]);
		createChatStream.mockReturnValue(new ReadableStream());
	});

	it('answers 401 without a session, before reading the cellar', async () => {
		await expect(call(null)).rejects.toMatchObject({ status: 401 });
		expect(loadCave).not.toHaveBeenCalled();
	});

	it('answers 403 to a regular user, before reading the cellar', async () => {
		await expect(call({ id: 1, role: 'USER' })).rejects.toMatchObject({ status: 403 });
		expect(loadCave).not.toHaveBeenCalled();
	});

	it.each(['PREMIUM', 'ADMIN'])('lets a %s user in', async (role) => {
		await expect(call({ id: 1, role })).resolves.toBeInstanceOf(Response);
	});

	it('answers 400 for an invalid conversation', async () => {
		await expect(call(premium, { messages: [] })).rejects.toMatchObject({ status: 400 });
		expect(createChatStream).not.toHaveBeenCalled();
	});

	it('answers 503 when the API key is missing', async () => {
		vi.stubEnv('MISTRAL_API_KEY', '');
		await expect(call(premium)).rejects.toMatchObject({ status: 503 });
		expect(createChatStream).not.toHaveBeenCalled();
	});

	it('streams a reply built from the cellar of the logged-in user', async () => {
		const cave = [{ id: 42 }];
		loadCave.mockResolvedValue(cave);

		const response = await call({ id: 7, role: 'PREMIUM' });

		expect(loadCave).toHaveBeenCalledWith(7);
		expect(createChatStream).toHaveBeenCalledWith('test-key', cave, [
			{ role: 'user', content: 'Salut' }
		]);
		expect(response.headers.get('Content-Type')).toContain('application/x-ndjson');
	});
});
