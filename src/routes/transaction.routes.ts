import { Router, Request, Response } from 'express'
import { TransactionService } from '../services/TransactionService'
import { authMiddleware } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'

const router = Router()
const transactionService = new TransactionService()

router.use(authMiddleware)

// Send transaction
router.post(
  '/send',
  asyncHandler(async (req: Request, res: Response) => {
    const { walletId, to, amount, rpcUrl } = req.body
    const userId = req.userId as string

    if (!walletId || !to || !amount || !rpcUrl) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const transaction = await transactionService.sendEthTransaction(
      walletId,
      userId,
      to,
      amount,
      rpcUrl
    )

    res.status(201).json(transaction)
  })
)

// Get wallet transactions
router.get(
  '/wallet/:walletId',
  asyncHandler(async (req: Request, res: Response) => {
    const transactions = await transactionService.getWalletTransactions(req.params.walletId)
    res.json(transactions)
  })
)

// Update transaction status
router.patch(
  '/:id/status',
  asyncHandler(async (req: Request, res: Response) => {
    const { status, blockNumber } = req.body
    await transactionService.updateTransactionStatus(req.params.id, status, blockNumber)
    res.json({ message: 'Transaction updated' })
  })
)

export default router
