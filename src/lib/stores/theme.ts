import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export const THEMES = ['light', 'retro', 'valentine', 'coffee', 'sunset'] as const;
export type Theme = (typeof THEMES)[number];

const DEFAULT_THEME: Theme = 'retro';
const STORAGE_KEY = 'theme';

const getInitialTheme = (): Theme => {
	if (!browser) return DEFAULT_THEME;
	const stored = localStorage.getItem(STORAGE_KEY);
	return THEMES.includes(stored as Theme) ? (stored as Theme) : DEFAULT_THEME;
};

export const theme = writable<Theme>(getInitialTheme());

export const setTheme = (value: Theme) => {
	theme.set(value);
	if (browser) {
		localStorage.setItem(STORAGE_KEY, value);
		document.documentElement.setAttribute('data-theme', value);
	}
};

export const applyStoredTheme = () => {
	if (browser) {
		document.documentElement.setAttribute('data-theme', getInitialTheme());
	}
};
