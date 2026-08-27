import { Router, Request, Response } from 'express'
import { WalletService } from '../services/WalletService'
import { authMiddleware } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'

const router = Router()
const walletService = new WalletService()

router.use(authMiddleware)

// Create wallet from seed phrase
router.post(
  '/create',
  asyncHandler(async (req: Request, res: Response) => {
    const { seedPhrase, chain, network } = req.body
    const userId = req.userId as string

    if (!seedPhrase || !chain || !network) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const { wallet, privateKey } = await walletService.createWalletFromSeed(
      userId,
      seedPhrase,
      chain,
      network
    )

    res.status(201).json({ wallet, privateKey })
  })
)

// Get user wallets
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.userId as string
    const wallets = await walletService.getUserWallets(userId)
    res.json(wallets)
  })
)

// Get wallet by ID
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.userId as string
    const wallet = await walletService.getWalletById(req.params.id, userId)
    res.json(wallet)
  })
)

// Update wallet balance
router.patch(
  '/:id/balance',
  asyncHandler(async (req: Request, res: Response) => {
    const { balance } = req.body
    await walletService.updateBalance(req.params.id, balance)
    res.json({ message: 'Balance updated' })
  })
)

export default router
