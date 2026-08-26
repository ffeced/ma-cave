import { describe, it, expect } from 'vitest';
import { isRedirect } from '@sveltejs/kit';
import { checkConnection } from './guard';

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
		const user = { id: 1, email: 'user@example.com' };
		expect(checkConnection({ user })).toBe(user);
	});
});
