import { writable } from 'svelte/store';

export const waiting = writable<boolean>(false);

export const showWaiting = () => waiting.set(true);
export const hideWaiting = () => waiting.set(false);
