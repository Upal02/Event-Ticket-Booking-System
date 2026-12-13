import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'

import authRoutes from './routes/authRoutes.js'
import publicRoutes from './routes/publicRoutes.js'
import customerRoutes from './routes/customerRoutes.js'
import vendorRoutes from './routes/vendorRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import { HttpError } from './utils/http.js'

const app = express()

app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    }),
)

// Vendor posters are sent as data URLs, so allow larger JSON bodies.
app.use(express.json({ limit: '8mb' }))

app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'EVENTSPACE API is running.' })
})

app.use('/api/auth', authRoutes)
app.use('/api', publicRoutes)
app.use('/api/customer', customerRoutes)
app.use('/api/vendor', vendorRoutes)
app.use('/api/admin', adminRoutes)

app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' })
})

// Central error handler: consistent { success: false, message } responses.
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
