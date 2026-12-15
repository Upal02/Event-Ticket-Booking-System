import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'

import authRoutes from './routes/authRoutes.js'
import publicRoutes from './routes/publicRoutes.js'
import customerRoutes from './routes/customerRoutes.js'
import vendorRoutes from './routes/vendorRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import { HttpError } from './utils/http.js'

/**
 * Express application setup: middleware, route mounting and error handling.
 *
 * Route groups and who can reach them:
 *   /api/auth      registration, OTP verification, login, session (mixed)
 *   /api           public catalogue: cities and published events
 *   /api/customer  CUSTOMER role only
 *   /api/vendor    VENDOR role only
 *   /api/admin     ADMIN role only
 *
 * Route handlers are async and do not use try/catch. Express 5 forwards
 * rejected promises to the error handler at the bottom of this file, so a
 * service can simply throw an HttpError.
 */
const app = express()

// Only the configured frontend origin may call the API from a browser.
app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    }),
)

// Vendor posters are sent as data URLs, so allow larger JSON bodies.
app.use(express.json({ limit: '8mb' }))

// Lightweight liveness check that does not touch the database.
app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'EVENTSPACE API is running.' })
})

// ─── Routes ───────────────────────────────────────────────────────────────
// publicRoutes is mounted on the bare /api prefix, so it must come after the
// more specific /api/auth mount and before the /api 404 fallback below.
app.use('/api/auth', authRoutes)
app.use('/api', publicRoutes)
app.use('/api/customer', customerRoutes)
app.use('/api/vendor', vendorRoutes)
app.use('/api/admin', adminRoutes)

// Any /api path not matched above returns JSON instead of Express's HTML 404.
app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' })
})

// ─── Error handling ───────────────────────────────────────────────────────
// Central error handler: consistent { success: false, message } responses.
// Known errors (HttpError, body-parser failures) map to their status codes;
// anything else is logged and hidden behind a generic 500 message.
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
        res.status(error.status).json({
            success: false,
            message: error.message,
            ...(error.errors ? { errors: error.errors } : {}),
        })
        return
    }

    const bodyError = error as { type?: string; status?: number }

    if (bodyError?.type === 'entity.too.large') {
        res.status(413).json({ success: false, message: 'The uploaded content is too large.' })
        return
    }

    if (bodyError?.type === 'entity.parse.failed') {
        res.status(400).json({ success: false, message: 'Malformed JSON request body.' })
        return
    }

    console.error(error)
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' })
})

export default app
