import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from 'prisma/config';
import { PrismaClient } from '../generated/client';

// expose a singleton
const adapter = new PrismaPg({ connectionString: env('POSTGRES_PRISMA_URL') });
export const db = new PrismaClient({ adapter });
