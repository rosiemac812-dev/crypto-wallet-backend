import { Router, Request, Response } from 'express'
import { AuthService } from '../services/AuthService'
import { WalletService } from '../services/WalletService'
import { asyncHandler } from '../middleware/errorHandler'

const router = Router()
const authService = new AuthService()
const walletService = new WalletService()

// Register
router.post(
  '/register',
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password, seedPhrase } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' })
    }

    const user = await authService.register(email, password, seedPhrase)
    const token = require('jsonwebtoken').sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    )

    res.status(201).json({ user, token })
  })
)

// Login
router.post(
  '/login',
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' })
    }

    const { user, token } = await authService.login(email, password)
    res.json({ user, token })
  })
)

// Generate seed phrase
router.post(
  '/generate-seed',
  asyncHandler(async (req: Request, res: Response) => {
    const { strength } = req.body // 128 or 256
    const seedPhrase = walletService.generateSeedPhrase(strength || 128)
    res.json({ seedPhrase })
  })
)

// Validate seed phrase
router.post(
  '/validate-seed',
  asyncHandler(async (req: Request, res: Response) => {
    const { seedPhrase } = req.body
    const isValid = walletService.validateSeedPhrase(seedPhrase)
    res.json({ isValid })
  })
)

export default router
