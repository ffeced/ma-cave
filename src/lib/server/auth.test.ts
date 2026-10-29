import { describe, it, expect, vi, beforeEach } from 'vitest';

const { sessionCreate, sessionFindUnique, sessionDelete } = vi.hoisted(() => ({
	sessionCreate: vi.fn(),
	sessionFindUnique: vi.fn(),
	sessionDelete: vi.fn()
}));

vi.mock('#lib/db.server.js', () => ({
	db: {
		session: {
			create: sessionCreate,
			findUnique: sessionFindUnique,
			delete: sessionDelete
		}
	}
}));

import {
	createSession,
	validateSessionToken,
	invalidateSession,
	hashSessionToken,
	SESSION_COOKIE_NAME
} from './auth';

function makeCookiesMock() {
	return {
		set: vi.fn(),
		delete: vi.fn(),
		get: vi.fn()
	};
}

describe('createSession', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('persists a random token in the database, tied to the given user', async () => {
		sessionCreate.mockResolvedValue({});
		const cookies = makeCookiesMock();

		await createSession(42, cookies as never);

		expect(sessionCreate).toHaveBeenCalledTimes(1);
		const { data } = sessionCreate.mock.calls[0][0];
		expect(data.userId).toBe(42);
		// Le token stocké est le SHA-256 (64 hex) du token envoyé dans le cookie, jamais le token lui-même.
		expect(data.token).toMatch(/^[0-9a-f]{64}$/);
		const [, cookieToken] = cookies.set.mock.calls[0];
		expect(data.token).not.toBe(cookieToken);
		expect(data.token).toBe(hashSessionToken(cookieToken));
		expect(data.expiresAt).toBeInstanceOf(Date);
		expect(data.expiresAt.getTime()).toBeGreaterThan(Date.now());
	});

	it('sets the session cookie with hardened security flags', async () => {
		sessionCreate.mockResolvedValue({});
		const cookies = makeCookiesMock();

		await createSession(1, cookies as never);

		expect(cookies.set).toHaveBeenCalledTimes(1);
		const [name, token, options] = cookies.set.mock.calls[0];
		expect(name).toBe(SESSION_COOKIE_NAME);
		expect(token).toMatch(/^[0-9a-f]{64}$/);
		expect(options).toMatchObject({
			path: '/',
			httpOnly: true,
			secure: true,
			sameSite: 'lax'
		});
	});

	it('generates a different token on every call (not forgeable/predictable)', async () => {
		sessionCreate.mockResolvedValue({});
		const cookies = makeCookiesMock();

		await createSession(1, cookies as never);
		await createSession(1, cookies as never);

		const [, firstToken] = cookies.set.mock.calls[0];
		const [, secondToken] = cookies.set.mock.calls[1];
		expect(firstToken).not.toBe(secondToken);
	});
});

describe('validateSessionToken', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('returns null when no token is provided', async () => {
		const user = await validateSessionToken(undefined);
		expect(user).toBeNull();
		expect(sessionFindUnique).not.toHaveBeenCalled();
	});

	it('returns null for an unknown/forged token', async () => {
		sessionFindUnique.mockResolvedValue(null);

		const user = await validateSessionToken('forged-token');

		expect(user).toBeNull();
		expect(sessionFindUnique).toHaveBeenCalledWith(
			expect.objectContaining({ where: { token: hashSessionToken('forged-token') } })
		);
	});

	it('returns the associated user for a valid, non-expired token', async () => {
		const future = new Date(Date.now() + 60_000);
		sessionFindUnique.mockResolvedValue({
			token: 'valid-token',
			expiresAt: future,
			user: { id: 7, email: 'user@example.com', role: 'USER' }
		});

		const user = await validateSessionToken('valid-token');

		expect(user).toEqual({ id: 7, email: 'user@example.com', role: 'USER' });
	});

	it('rejects and deletes an expired session', async () => {
		const past = new Date(Date.now() - 60_000);
		sessionFindUnique.mockResolvedValue({
			token: 'expired-token',
			expiresAt: past,
			user: { id: 7, email: 'user@example.com', role: 'USER' }
		});
		sessionDelete.mockResolvedValue({});

		const user = await validateSessionToken('expired-token');

		expect(user).toBeNull();
		expect(sessionDelete).toHaveBeenCalledWith({
			where: { token: hashSessionToken('expired-token') }
		});
	});
});

describe('invalidateSession', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('deletes the session tied to the given token', async () => {
		sessionDelete.mockResolvedValue({});

		await invalidateSession('some-token');

		expect(sessionDelete).toHaveBeenCalledWith({
			where: { token: hashSessionToken('some-token') }
		});
	});

	it('does nothing when there is no token', async () => {
		await invalidateSession(undefined);

		expect(sessionDelete).not.toHaveBeenCalled();
	});
});
