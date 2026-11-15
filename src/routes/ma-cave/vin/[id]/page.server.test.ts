import { describe, it, expect, vi, beforeEach } from 'vitest';
import { isRedirect } from '@sveltejs/kit';

const { updateMany } = vi.hoisted(() => ({ updateMany: vi.fn() }));

vi.mock('#lib/db.server.js', () => ({ db: { bouteille: { updateMany } } }));

import { actions } from './+page.server';

const boire = (user: unknown, bouteilleId: string) => {
	const body = new FormData();
	body.set('bouteilleId', bouteilleId);
	const request = new Request('http://localhost/ma-cave/vin/3?/boire', { method: 'POST', body });
	return actions.boire({ request, locals: { user }, params: { id: '3' } } as never);
};

describe('boire action', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		updateMany.mockResolvedValue({ count: 1 });
	});

	it('redirects to /login without a session', async () => {
		await expect(boire(null, '12')).rejects.toSatisfy(isRedirect);
		expect(updateMany).not.toHaveBeenCalled();
	});

	it('decrements one bottle owned by the user, only while in stock', async () => {
		await expect(boire({ id: 7, role: 'USER' }, '12')).resolves.toEqual({ bu: 12 });
		expect(updateMany).toHaveBeenCalledWith({
			where: { id: 12, vinId: 3, vin: { userId: 7 }, quantite: { gt: 0 } },
			data: { quantite: { decrement: 1 } }
		});
	});

	it('fails with 409 when nothing was left to drink (or the bottle is not the user’s)', async () => {
		updateMany.mockResolvedValue({ count: 0 });
		await expect(boire({ id: 7, role: 'USER' }, '12')).resolves.toMatchObject({ status: 409 });
	});

	it('rejects a malformed id without touching the database', async () => {
		await expect(boire({ id: 7, role: 'USER' }, 'abc')).resolves.toMatchObject({ status: 400 });
		expect(updateMany).not.toHaveBeenCalled();
	});
});
