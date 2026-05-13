import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import feedbackRouter from './routes/feedback.js'
import adminRouter from './routes/admin.js'
import { errorMiddleware } from './middleware/error.js'

const app = express()

app.use(cors())
app.use(express.json({ limit: '10kb' }))

app.use('/api', feedbackRouter)
app.use('/api/admin', adminRouter)

app.use(errorMiddleware)

export default app
