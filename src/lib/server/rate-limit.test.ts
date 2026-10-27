import { describe, it, expect, vi, beforeEach } from 'vitest';

const { count, createMany, deleteMany } = vi.hoisted(() => ({
	count: vi.fn(),
	createMany: vi.fn(),
	deleteMany: vi.fn()
}));

vi.mock('#lib/db.server.js', () => ({
	db: { loginAttempt: { count, createMany, deleteMany } }
}));

import { isLoginBlocked, recordLoginFailure, clearLoginFailures } from './rate-limit';

describe('isLoginBlocked', () => {
	beforeEach(() => vi.clearAllMocks());

	it('allows login under the thresholds', async () => {
		count.mockResolvedValue(4);
		expect(await isLoginBlocked('a@b.c', '1.1.1.1')).toBe(false);
	});

	it('blocks after 5 failures for the same email', async () => {
		count.mockImplementation(async ({ where }) => (where.key.startsWith('email:') ? 5 : 0));
		expect(await isLoginBlocked('a@b.c', '1.1.1.1')).toBe(true);
	});

	it('blocks after 20 failures from the same IP', async () => {
		count.mockImplementation(async ({ where }) => (where.key.startsWith('ip:') ? 20 : 0));
		expect(await isLoginBlocked('a@b.c', '1.1.1.1')).toBe(true);
	});

	it('normalizes the email (case and spaces) so it cannot be bypassed', async () => {
		count.mockResolvedValue(0);
		await isLoginBlocked('  A@B.C ', '1.1.1.1');
		expect(count.mock.calls.map((c) => c[0].where.key)).toContain('email:a@b.c');
	});
});

describe('recordLoginFailure / clearLoginFailures', () => {
	beforeEach(() => vi.clearAllMocks());

	it('records one entry per email and IP, and purges old entries', async () => {
		await recordLoginFailure('A@b.c', '1.1.1.1');
		expect(createMany).toHaveBeenCalledWith({
			data: [{ key: 'email:a@b.c' }, { key: 'ip:1.1.1.1' }]
		});
		expect(deleteMany).toHaveBeenCalledTimes(1);
	});

	it('clears only the email counter', async () => {
		await clearLoginFailures('a@b.c');
		expect(deleteMany).toHaveBeenCalledWith({ where: { key: 'email:a@b.c' } });
	});
});
