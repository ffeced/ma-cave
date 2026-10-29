import { Couleur } from '#lib/model/couleur.js';
import { VOLUMES } from '#lib/model/bouteille.js';

export class ValidationError extends Error {}

const MAX_NAME = 200;
const MAX_COMMENT = 2000;
const MAX_URL = 500;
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

/** Site internet : uniquement http(s), car la valeur finit dans un `href`. */
function url(value: FormDataEntryValue | null, label: string) {
	const str = text(value, label, MAX_URL);
	if (!str) return '';
	try {
		const { protocol } = new URL(str);
		if (protocol === 'http:' || protocol === 'https:') return str;
	} catch {
		// tombe dans l'erreur ci-dessous
	}
	throw new ValidationError(`${label} doit être une adresse http(s) valide.`);
}

const isFrance = (pays: string) =>
	/^(france|fr|république française|republique francaise)$/i.test(pays);

/** France : 5 chiffres. Ailleurs, les formats varient trop : lettres, chiffres, espaces et tirets. */
function codePostal(value: string, pays: string) {
	if (!value) return '';
	const valid = isFrance(pays)
		? /^\d{5}$/.test(value)
		: /^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/.test(value);
	if (!valid) {
		throw new ValidationError(
			isFrance(pays) ? 'Le code postal doit comporter 5 chiffres.' : 'Le code postal est invalide.'
		);
	}
	return value;
}

/** Séparateurs usuels tolérés ; 6 à 15 chiffres (E.164), et 10 chiffres commençant par 0 pour la France. */
function telephone(value: string, pays: string) {
	if (!value) return '';
	const digits = value.replace(/\D/g, '');
	const international = value.startsWith('+');
	let valid =
		/^\+?[\d\s().-]+$/.test(value) &&
		!/(?!^)\+/.test(value) &&
		digits.length >= 6 &&
		digits.length <= 15;
	if (valid && isFrance(pays) && !international) valid = /^0\d{9}$/.test(digits);
	if (!valid) throw new ValidationError('Le téléphone est invalide.');
	return value;
}

/** Champs optionnels du domaine : une chaîne vide devient null (champ effacé en base). */
export function parseDomaineFields(data: FormData) {
	const optional = (value: string) => value || null;
	const pays = text(data.get('pays'), 'Le pays', 100);
	return {
		rue: optional(text(data.get('rue'), 'La rue', MAX_NAME)),
		codePostal: optional(codePostal(text(data.get('codePostal'), 'Le code postal', 20), pays)),
		ville: optional(text(data.get('ville'), 'La ville', MAX_NAME)),
		pays: optional(pays),
		telephone: optional(telephone(text(data.get('telephone'), 'Le téléphone', 30), pays)),
		siteInternet: optional(url(data.get('siteInternet'), 'Le site internet'))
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
