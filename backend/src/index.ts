import 'dotenv/config'
import { execSync } from 'child_process'
import app from './app.js'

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
