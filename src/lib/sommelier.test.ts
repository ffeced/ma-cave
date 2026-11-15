import { describe, it, expect } from 'vitest';
import { canUseSommelier, parseReply, vinLabel } from './sommelier';

describe('canUseSommelier', () => {
	it('is reserved to premium users and admins', () => {
		expect(canUseSommelier({ role: 'PREMIUM' })).toBe(true);
		expect(canUseSommelier({ role: 'ADMIN' })).toBe(true);
		expect(canUseSommelier({ role: 'USER' })).toBe(false);
		expect(canUseSommelier(null)).toBe(false);
	});
});

const labels = new Map([[42, 'Domaine X – Cuvée Y']]);

describe('parseReply', () => {
	it('replaces a known reference with the name from the database', () => {
		expect(parseReply('Ouvre [vin:42], millésime 2016.', labels)).toEqual([
			{ type: 'text', text: 'Ouvre ' },
			{ type: 'vin', id: 42, label: 'Domaine X – Cuvée Y' },
			{ type: 'text', text: ', millésime 2016.' }
		]);
	});

	it('never turns an id outside the cellar into a link', () => {
		expect(parseReply('[vin:7]', labels)).toEqual([{ type: 'unknown-vin' }]);
	});

	it('hides a reference still being streamed', () => {
		for (const partial of ['[', '[v', '[vin', '[vin:', '[vin:4']) {
			expect(parseReply(`Ouvre ${partial}`, labels)).toEqual([{ type: 'text', text: 'Ouvre ' }]);
		}
	});

	it('keeps ordinary brackets', () => {
		expect(parseReply('Un vin [souple] et fruité', labels)).toEqual([
			{ type: 'text', text: 'Un vin [souple] et fruité' }
		]);
	});

	it('handles several references in a row', () => {
		expect(parseReply('[vin:42][vin:42]', labels)).toHaveLength(2);
	});
});

describe('vinLabel', () => {
	it('combines the domain and the cuvée', () => {
		expect(vinLabel({ cuvee: 'Cuvée Y', domaine: { nom: 'Domaine X' } })).toBe(
			'Domaine X – Cuvée Y'
		);
	});
});
