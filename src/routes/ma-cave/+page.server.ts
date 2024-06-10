import type { PageServerLoad } from "./$types";
import { checkConnection } from "$lib/guard";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const load: PageServerLoad = async ({ cookies }) => {
    checkConnection(cookies);

    return {
        vins: await prisma.vin.findMany({
            include: {
                domaine: true // will include all fields
            }
        }),
    };
} 