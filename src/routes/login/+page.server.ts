import { db } from '$lib/db.server.js';
import { redirect } from '@sveltejs/kit';

export const actions = {
    login: async ({ cookies, request }) => {
        const data = await request.formData();
        const email = data.get('email') as string;
        const password = data.get('password') as string;

        if (email !== null && password !== null) {

            const user = await db.user.findUnique({ where: { email: email, password: password } });
            if (user?.id) {
                cookies.set('sessionId', email, {
                    path: '/'
                });
                cookies.set('userId', '' + user.id, {
                    path: '/'
                });
                redirect(302, '/ma-cave');
            }
        }
    },
};