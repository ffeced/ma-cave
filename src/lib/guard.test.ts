import { describe, it, expect } from 'vitest';
import { isHttpError, isRedirect } from '@sveltejs/kit';
import { checkConnection, checkRole } from './guard';

describe('checkConnection', () => {
	it('redirects to /login when there is no authenticated user', () => {
		try {
			checkConnection({ user: null });
			expect.unreachable('checkConnection should have thrown a redirect');
		} catch (e) {
			expect(isRedirect(e)).toBe(true);
			if (isRedirect(e)) {
				expect(e.status).toBe(302);
				expect(e.location).toBe('/login');
			}
		}
	});

	it('returns the connected user without redirecting when authenticated', () => {
		const user = { id: 1, email: 'user@example.com', role: 'USER' as const };
		expect(checkConnection({ user })).toBe(user);
	});
});

describe('checkRole', () => {
	const user = { id: 1, email: 'user@example.com', role: 'USER' as const };
	const admin = { id: 2, email: 'admin@example.com', role: 'ADMIN' as const };

	it('redirects to /login when there is no authenticated user', () => {
		try {
			checkRole({ user: null }, 'ADMIN');
			expect.unreachable('checkRole should have thrown a redirect');
		} catch (e) {
			expect(isRedirect(e)).toBe(true);
		}
	});

	it('answers 403 when the user does not have an allowed role', () => {
		try {
			checkRole({ user }, 'ADMIN');
			expect.unreachable('checkRole should have thrown an error');
		} catch (e) {
			expect(isHttpError(e, 403)).toBe(true);
		}
	});

	it('returns the user when their role is allowed', () => {
		expect(checkRole({ user: admin }, 'ADMIN')).toBe(admin);
		expect(checkRole({ user }, 'USER', 'ADMIN')).toBe(user);
	});
});
