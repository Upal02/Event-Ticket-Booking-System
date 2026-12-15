// Vitest setup for the backend API tests in tests/ (run with `npm test`).
import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/**/*.test.ts"],
        globals: false,
        clearMocks: true,
        restoreMocks: true,
    },
});
