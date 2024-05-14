import { redirect, type Handle } from "@sveltejs/kit";


const handleAuth: Handle = async ({ event, resolve }) => {

    if (event.route.id?.startsWith('/ma-cave')) {
        const sessionId = event.cookies.get('sessionId');
        if (!sessionId) {
            redirect(301, '/login')
        }
    }
    return await resolve(event);
};


export const handle = handleAuth;
