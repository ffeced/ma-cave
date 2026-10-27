import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as argon2 from 'argon2';

const { userFindUnique, createSession, isLoginBlocked, recordLoginFailure, clearLoginFailures } =
	vi.hoisted(() => ({
		userFindUnique: vi.fn(),
		createSession: vi.fn(),
		isLoginBlocked: vi.fn(),
		recordLoginFailure: vi.fn(),
		clearLoginFailures: vi.fn()
	}));

vi.mock('#lib/db.server.js', () => ({
	db: { user: { findUnique: userFindUnique } }
}));

vi.mock('#lib/server/auth.js', () => ({
	createSession
}));

vi.mock('#lib/server/rate-limit.js', () => ({
	isLoginBlocked,
	recordLoginFailure,
	clearLoginFailures
}));

import { actions } from './+page.server';

function makeRequestEvent(email: string, password: string) {
	const form = new FormData();
	form.set('email', email);
	form.set('password', password);
	return {
		cookies: { set: vi.fn(), get: vi.fn(), delete: vi.fn() },
		request: { formData: async () => form },
		getClientAddress: () => '1.2.3.4'
	};
}

describe('login action', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		isLoginBlocked.mockResolvedValue(false);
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

	it('records a failure when credentials are wrong', async () => {
		userFindUnique.mockResolvedValue(null);
		await actions.login(makeRequestEvent('user@example.com', 'nope') as never);

		expect(recordLoginFailure).toHaveBeenCalledWith('user@example.com', '1.2.3.4');
	});

	it('returns 429 without checking credentials when the rate limit is hit', async () => {
		isLoginBlocked.mockResolvedValue(true);

		const result = await actions.login(makeRequestEvent('user@example.com', 'x') as never);

		expect(result).toMatchObject({ status: 429 });
		expect(userFindUnique).not.toHaveBeenCalled();
		expect(createSession).not.toHaveBeenCalled();
	});

	it('clears the failure counter after a successful login', async () => {
		const hash = await argon2.hash('correct-password');
		userFindUnique.mockResolvedValue({ id: 1, email: 'user@example.com', password: hash });

		await expect(
			actions.login(makeRequestEvent('user@example.com', 'correct-password') as never)
		).rejects.toMatchObject({ status: 302 });

		expect(clearLoginFailures).toHaveBeenCalledWith('user@example.com');
	});
});
