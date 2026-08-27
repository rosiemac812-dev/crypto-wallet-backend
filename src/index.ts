import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { AppDataSource } from './database/datasource'
import walletRoutes from './routes/wallet.routes'
import authRoutes from './routes/auth.routes'
import transactionRoutes from './routes/transaction.routes'
import { errorHandler } from './middleware/errorHandler'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json())

// Initialize database
AppDataSource.initialize()
  .then(() => {
    console.log('✅ Database connected')
  })
  .catch(error => {
    console.error('❌ Database connection failed:', error)
    process.exit(1)
  })

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/wallet', walletRoutes)
app.use('/api/transactions', transactionRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Error handling
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log(`📝 API Documentation: http://localhost:${PORT}/api/docs`)
})
