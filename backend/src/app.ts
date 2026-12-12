import express from 'express'
import cors from 'cors'

import authRoutes from './routes/authRoutes.js'

const app = express()

app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    }),
)

app.use(express.json())

app.use('/api/auth', authRoutes)

export default app