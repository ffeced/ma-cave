import { describe, it, expect, vi, beforeEach } from 'vitest';

const { invalidateSession, clearSessionCookie } = vi.hoisted(() => ({
	invalidateSession: vi.fn(),
	clearSessionCookie: vi.fn()
}));

vi.mock('#lib/server/auth.js', () => ({
	SESSION_COOKIE_NAME: 'session_token',
	invalidateSession,
	clearSessionCookie
}));

import * as logout from './+server';

describe('logout', () => {
	beforeEach(() => vi.clearAllMocks());

	it('only exposes POST (a GET link must not log the user out)', () => {
		expect(Object.keys(logout)).toEqual(['POST']);
	});

	it('invalidates the session, clears the cookie and redirects to /login', async () => {
		const cookies = { get: vi.fn().mockReturnValue('tok') };

		await expect(logout.POST({ cookies } as never)).rejects.toMatchObject({
			status: 303,
			location: '/login'
		});

		expect(invalidateSession).toHaveBeenCalledWith('tok');
		expect(clearSessionCookie).toHaveBeenCalledWith(cookies);
	});
});
