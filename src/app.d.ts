// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			user: { id: number; email: string; role: import('./generated/enums').Role } | null;
		}
		// interface PageData {}
		interface PageState {
			/** Vin ouvert dans le tiroir de la cave (shallow routing). */
			vinId?: number;
		}
		// interface Platform {}
	}
}

export {};
