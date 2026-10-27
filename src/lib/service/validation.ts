import { Couleur } from '#lib/model/couleur.js';
import { VOLUMES } from '#lib/model/bouteille.js';

export class ValidationError extends Error {}

const MAX_NAME = 200;
const MAX_COMMENT = 2000;
const MIN_MILLESIME = 1800;
const MAX_QUANTITE = 10_000;

function text(value: FormDataEntryValue | null, label: string, max: number, required = false) {
	const str = typeof value === 'string' ? value.trim() : '';
	if (required && !str) throw new ValidationError(`${label} est requis.`);
	if (str.length > max)
		throw new ValidationError(`${label} est trop long (${max} caractères max).`);
	return str;
}

function integer(value: FormDataEntryValue | null, label: string, min: number, max: number) {
	const num = typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
	if (!Number.isInteger(num) || num < min || num > max) {
		throw new ValidationError(`${label} doit être un entier entre ${min} et ${max}.`);
	}
	return num;
}

export function parseVinFields(data: FormData) {
	const couleur = data.get('couleur');
	if (!Object.values(Couleur).includes(couleur as Couleur)) {
		throw new ValidationError('Type de vin invalide.');
	}
	return {
		couleur: couleur as Couleur,
		domaine: text(data.get('domaine'), 'Le domaine', MAX_NAME, true),
		cuvee: text(data.get('cuvee'), 'La cuvée', MAX_NAME, true),
		vignoble: text(data.get('vignoble'), 'Le vignoble', MAX_NAME),
		appelation: text(data.get('appelation'), "L'appelation", MAX_NAME),
		commentaire: text(data.get('commentaire'), 'Le commentaire', MAX_COMMENT),
		caracteristiqueIds: data
			.getAll('caracteristiques')
			.map(Number)
			.filter((id) => Number.isInteger(id) && id > 0)
	};
}

export function parseQuantite(data: FormData) {
	return integer(data.get('quantite'), 'La quantité', 0, MAX_QUANTITE);
}

export function parseBouteilleFields(data: FormData) {
	const volume = data.get('volume');
	if (!VOLUMES.includes(volume as (typeof VOLUMES)[number])) {
		throw new ValidationError('Volume invalide.');
	}
	return {
		millesime: integer(
			data.get('millesime'),
			'Le millésime',
			MIN_MILLESIME,
			new Date().getFullYear()
		),
		quantite: parseQuantite(data),
		volume: volume as string,
		commentaire: text(data.get('commentaire'), 'Le commentaire', MAX_COMMENT)
	};
}

/** Nom de fichier sûr : pas de séparateur de chemin ni de caractère exotique. */
export function safeFileBaseName(name: string) {
	const base = name
		.replace(/\.[^./]+$/, '')
		.replace(/[^a-zA-Z0-9_-]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 50);
	return base || 'etiquette';
}
