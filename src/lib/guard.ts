// place files you want to import through the `$lib` alias in this folder.

import { redirect, type Cookies } from "@sveltejs/kit";

export function checkConnection(cookies: Cookies) {
    if (!cookies.get('sessionId')) {
        redirect(301, '/login')
    }
}