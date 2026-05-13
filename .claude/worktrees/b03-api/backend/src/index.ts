import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { execSync } from 'child_process'
import feedbackRouter from './routes/feedback.js'
import adminRouter from './routes/admin.js'
import { errorMiddleware } from './middleware/error.js'

const app = express()

app.use(cors())
app.use(express.json({ limit: '10kb' }))

app.use('/api', feedbackRouter)
app.use('/api/admin', adminRouter)

app.use(errorMiddleware)

const PORT = process.env.PORT || 3001

async function main() {
  try {
    execSync('npx prisma db push', { stdio: 'inherit' })
  } catch {
    console.log('Database sync failed, continuing...')
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
}

main()
