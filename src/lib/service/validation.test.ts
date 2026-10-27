import { describe, it, expect } from 'vitest';
import {
	ValidationError,
	parseVinFields,
	parseBouteilleFields,
	parseQuantite,
	safeFileBaseName
} from './validation';

function form(values: Record<string, string>) {
	const f = new FormData();
	for (const [k, v] of Object.entries(values)) f.set(k, v);
	return f;
}

const vin = { couleur: 'Rouge', domaine: ' Domaine X ', cuvee: 'Cuvée Y' };
const bouteille = { millesime: '2015', volume: '0,75L', quantite: '3' };

describe('parseVinFields', () => {
	it('accepts valid data and trims text', () => {
		expect(parseVinFields(form(vin))).toMatchObject({ couleur: 'Rouge', domaine: 'Domaine X' });
	});

	it('rejects a colour outside the enum', () => {
		expect(() => parseVinFields(form({ ...vin, couleur: 'Bleu' }))).toThrow(ValidationError);
	});

	it('rejects a missing domaine or cuvée', () => {
		expect(() => parseVinFields(form({ ...vin, domaine: '  ' }))).toThrow(ValidationError);
		expect(() => parseVinFields(form({ ...vin, cuvee: '' }))).toThrow(ValidationError);
	});

	it('rejects overly long fields', () => {
		expect(() => parseVinFields(form({ ...vin, cuvee: 'a'.repeat(201) }))).toThrow(ValidationError);
		expect(() => parseVinFields(form({ ...vin, commentaire: 'a'.repeat(2001) }))).toThrow(
			ValidationError
		);
	});

	it('keeps only positive integer characteristic ids', () => {
		const f = form(vin);
		['1', 'abc', '-2', '3.5', '4'].forEach((v) => f.append('caracteristiques', v));
		expect(parseVinFields(f).caracteristiqueIds).toEqual([1, 4]);
	});
});

describe('parseBouteilleFields', () => {
	it('accepts valid data', () => {
		expect(parseBouteilleFields(form(bouteille))).toMatchObject({
			millesime: 2015,
			quantite: 3,
			volume: '0,75L'
		});
	});

	it.each([
		['millesime', 'abc'],
		['millesime', '1500'],
		['millesime', '3000'],
		['millesime', '2015.5'],
		['quantite', '-1'],
		['quantite', 'NaN'],
		['quantite', ''],
		['quantite', '99999'],
		['volume', '100L']
	])('rejects %s = %s', (key, value) => {
		expect(() => parseBouteilleFields(form({ ...bouteille, [key]: value }))).toThrow(
			ValidationError
		);
	});
});

describe('parseQuantite', () => {
	it('allows 0 (last bottle drunk)', () => {
		expect(parseQuantite(form({ quantite: '0' }))).toBe(0);
	});
});

describe('safeFileBaseName', () => {
	it('strips path separators and extension', () => {
		expect(safeFileBaseName('../../etc/passwd.png')).toBe('etc-passwd');
	});
	it('falls back when nothing usable remains', () => {
		expect(safeFileBaseName('日本語.jpg')).toBe('etiquette');
	});
});
