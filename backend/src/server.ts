/**
 * Process entry point for the EVENTSPACE API.
 *
 * Loads environment variables, verifies the PostgreSQL connection and only
 * then starts listening. The Express app itself lives in app.ts so tests can
 * import it without opening a port.
 */
import "dotenv/config";
import app from "./app.js";
import { prisma } from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

// Fail fast: if the database is unreachable the server exits instead of
// accepting requests it cannot serve.
const startServer = async () => {
    try {
        await prisma.$connect();
        console.log("PostgreSQL connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed:", error);
        await prisma.$disconnect();
        process.exit(1);
    }
};

startServer();
