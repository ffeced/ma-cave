import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as argon2 from 'argon2';

const { userFindUnique, createSession } = vi.hoisted(() => ({
	userFindUnique: vi.fn(),
	createSession: vi.fn()
}));

vi.mock('$lib/db.server.js', () => ({
	db: { user: { findUnique: userFindUnique } }
}));

vi.mock('$lib/server/auth', () => ({
	createSession
}));

import { actions } from './+page.server';

function makeRequestEvent(email: string, password: string) {
	const form = new FormData();
	form.set('email', email);
	form.set('password', password);
	return {
		cookies: { set: vi.fn(), get: vi.fn(), delete: vi.fn() },
		request: { formData: async () => form }
	};
}

describe('login action', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('rejects missing credentials without querying the database', async () => {
		const event = makeRequestEvent('', '');
		const result = await actions.login(event as never);

		expect(result).toMatchObject({ status: 400 });
		expect(userFindUnique).not.toHaveBeenCalled();
		expect(createSession).not.toHaveBeenCalled();
	});

	it('rejects an unknown email with a generic error (no user enumeration)', async () => {
		userFindUnique.mockResolvedValue(null);
		const event = makeRequestEvent('unknown@example.com', 'whatever');

		const result = await actions.login(event as never);

		expect(result).toMatchObject({ status: 400, data: { error: 'Identifiants invalides.' } });
		expect(createSession).not.toHaveBeenCalled();
	});

	it('rejects a valid email with the wrong password, using the same generic error', async () => {
		const hash = await argon2.hash('correct-password');
		userFindUnique.mockResolvedValue({ id: 1, email: 'user@example.com', password: hash });
		const event = makeRequestEvent('user@example.com', 'wrong-password');

		const result = await actions.login(event as never);

		expect(result).toMatchObject({ status: 400, data: { error: 'Identifiants invalides.' } });
		expect(createSession).not.toHaveBeenCalled();
	});

	it('never compares the raw stored value against the submitted password (passwords must be hashed)', async () => {
		// Regression guard: if a plaintext password were ever stored/compared again,
		// this well-formed but non-hashed value would make argon2.verify throw,
		// and the login must still fail closed instead of leaking the error.
		userFindUnique.mockResolvedValue({ id: 1, email: 'user@example.com', password: 'plaintext' });
		const event = makeRequestEvent('user@example.com', 'plaintext');

		const result = await actions.login(event as never);

		expect(result).toMatchObject({ status: 400 });
		expect(createSession).not.toHaveBeenCalled();
	});

	it('creates a session and redirects on valid credentials', async () => {
		const hash = await argon2.hash('correct-password');
		userFindUnique.mockResolvedValue({ id: 1, email: 'user@example.com', password: hash });
		const event = makeRequestEvent('user@example.com', 'correct-password');

		await expect(actions.login(event as never)).rejects.toMatchObject({
			status: 302,
			location: '/ma-cave'
		});

		expect(createSession).toHaveBeenCalledWith(1, event.cookies);
	});
});
