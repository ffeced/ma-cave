import { describe, it, expect, vi, beforeEach } from 'vitest';
import { isHttpError, isRedirect } from '@sveltejs/kit';

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }));

vi.mock('#lib/db.server.js', () => ({ db: { vin: { findMany } } }));

import { load } from './+page.server';

const run = (user: unknown) => load({ locals: { user } } as never);

describe('sommelier page', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		findMany.mockResolvedValue([{ id: 42, cuvee: 'Cuvée Y', domaine: { nom: 'Domaine X' } }]);
	});

	it('redirects to /login without a session', async () => {
		await expect(run(null)).rejects.toSatisfy(isRedirect);
	});

	it('answers 403 to a regular user, before reading the cellar', async () => {
		await expect(run({ id: 1, role: 'USER' })).rejects.toSatisfy((e) => isHttpError(e, 403));
		expect(findMany).not.toHaveBeenCalled();
	});

	it.each(['PREMIUM', 'ADMIN'])('lists the in-stock wines of a %s user', async (role) => {
		await expect(run({ id: 7, role })).resolves.toEqual({
			vins: [{ id: 42, label: 'Domaine X – Cuvée Y' }]
		});
		expect(findMany.mock.calls[0][0].where.userId).toBe(7);
	});
});
