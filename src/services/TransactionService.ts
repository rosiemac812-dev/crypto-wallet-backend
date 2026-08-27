import { Transaction, TransactionType } from '../entities/Transaction'
import { Wallet } from '../entities/Wallet'
import { AppDataSource } from '../database/datasource'
import { ethers } from 'ethers'
import { WalletService } from './WalletService'

export class TransactionService {
  private transactionRepository = AppDataSource.getRepository(Transaction)
  private walletService = new WalletService()

  /**
   * Send transaction on Ethereum or Polygon
   */
  async sendEthTransaction(
    walletId: string,
    userId: string,
    to: string,
    amount: string,
    rpcUrl: string
  ): Promise<Transaction> {
    const wallet = await this.walletService.getWalletById(walletId, userId)
    const privateKey = await this.walletService.getPrivateKey(walletId, userId)

    const provider = new ethers.JsonRpcProvider(rpcUrl)
    const signer = new ethers.Wallet(privateKey, provider)

    // Send transaction
    const tx = await signer.sendTransaction({
      to,
      value: ethers.parseEther(amount),
    })

    // Record transaction
    const transaction = this.transactionRepository.create({
      walletId,
      hash: tx.hash,
      type: 'send' as TransactionType,
      from: wallet.address,
      to,
      amount,
      status: 'pending',
    })

    await this.transactionRepository.save(transaction)

    return transaction
  }

  /**
   * Get wallet transactions
   */
  async getWalletTransactions(walletId: string): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { walletId },
      order: { createdAt: 'DESC' },
    })
  }

  /**
   * Update transaction status
   */
  async updateTransactionStatus(
    transactionId: string,
    status: string,
    blockNumber?: number
  ): Promise<void> {
    await this.transactionRepository.update(
      { id: transactionId },
      { status: status as any, blockNumber }
    )
  }

  /**
   * Get transaction by hash
   */
  async getTransactionByHash(hash: string): Promise<Transaction | null> {
    return this.transactionRepository.findOne({ where: { hash } })
  }
}
