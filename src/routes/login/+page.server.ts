import { redirect, error } from '@sveltejs/kit';

export const actions = {
    login: async ({ cookies, request }) => {
        const data = await request.formData();
        const email = data.get('email') as string;
        const password = data.get('password') as string;
        if (email !== null && password !== null) {
            cookies.set('sessionId', email, {
                path: '/'
            });
            redirect(302, '/ma-cave');
        }
        error(403, 'Authentification failed');
    },
};