/**
 * Shared Prisma client for the whole backend.
 *
 * Prisma 7 talks to PostgreSQL through a driver adapter (@prisma/adapter-pg)
 * rather than a bundled engine, so the connection string is passed here
 * instead of being read from schema.prisma. Every service imports this single
 * instance to share one connection pool.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

// Fail at import time so a missing setting is obvious on startup.
if (!connectionString) {
    throw new Error("DATABASE_URL is not defined in the environment variables.");
}

const adapter = new PrismaPg({
    connectionString,
});

export const prisma = new PrismaClient({
    adapter,
});
