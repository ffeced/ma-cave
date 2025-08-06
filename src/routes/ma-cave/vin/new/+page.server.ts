import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";
import { db } from "$lib/db.server";
import { redirect } from "@sveltejs/kit";
import { put } from '@vercel/blob';
import { getFormData } from "$lib/service/form.service";

export const load: PageServerLoad = async ({ cookies }) => {
    checkConnection(cookies);
}


export const actions = {
    create: async ({ request }) => {

        await db.vin.create({data : await getFormData(request)});

        redirect(302, '/ma-cave');

    },
};