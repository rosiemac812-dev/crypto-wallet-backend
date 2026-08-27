import { Wallet, ChainType, NetworkType } from '../entities/Wallet'
import { AppDataSource } from '../database/datasource'
import * as bip39 from 'bip39'
import HDKey from 'hdkey'
import { ethers } from 'ethers'
import { encryptData, decryptData } from '../utils/encryption'

const ETHEREUM_PATH = "m/44'/60'/0'/0"
const BITCOIN_PATH = "m/44'/0'/0'/0"
const SOLANA_PATH = "m/44'/501'/0'/0'"

export class WalletService {
  private walletRepository = AppDataSource.getRepository(Wallet)

  /**
   * Generate new seed phrase (12 or 24 words)
   */
  generateSeedPhrase(strength: 128 | 256 = 128): string {
    return bip39.generateMnemonic(strength)
  }

  /**
   * Validate seed phrase
   */
  validateSeedPhrase(mnemonic: string): boolean {
    return bip39.validateMnemonic(mnemonic)
  }

  /**
   * Create wallet from seed phrase for a specific chain
   */
  async createWalletFromSeed(
    userId: string,
    mnemonic: string,
    chain: ChainType,
    network: NetworkType,
    derivationIndex: number = 0
  ): Promise<{ wallet: Wallet; privateKey: string }> {
    if (!bip39.validateMnemonic(mnemonic)) {
      throw new Error('Invalid seed phrase')
    }

    // Generate seed from mnemonic
    const seed = await bip39.mnemonicToSeed(mnemonic)
    const hdkey = HDKey.fromMasterSeed(seed)

    let derivationPath: string
    let address: string
    let publicKey: string
    let privateKey: string

    switch (chain) {
      case 'ethereum':
      case 'polygon':
        derivationPath = `${ETHEREUM_PATH}/${derivationIndex}`
        const ethChild = hdkey.derive(derivationPath)
        const ethPrivateKey = ethChild.privateKey
        privateKey = ethPrivateKey.toString('hex')
        const ethWallet = new ethers.Wallet('0x' + privateKey)
        address = ethWallet.address
        publicKey = ethWallet.publicKey
        break

      case 'bitcoin':
        derivationPath = `${BITCOIN_PATH}/${derivationIndex}`
        const btcChild = hdkey.derive(derivationPath)
        privateKey = btcChild.privateKey.toString('hex')
        // Bitcoin address derivation would go here (simplified)
        address = btcChild.publicKey.toString('hex')
        publicKey = address
        break

      case 'solana':
        derivationPath = `${SOLANA_PATH}/${derivationIndex}`
        const solChild = hdkey.derive(derivationPath)
        privateKey = solChild.privateKey.toString('hex')
        publicKey = solChild.publicKey.toString('hex')
        address = publicKey
        break

      default:
        throw new Error(`Unsupported chain: ${chain}`)
    }

    // Encrypt private key before storing
    const encryptedPrivateKey = encryptData(privateKey)

    const wallet = this.walletRepository.create({
      userId,
      chain,
      network,
      address,
      publicKey,
      encryptedPrivateKey,
      derivationPath: derivationIndex,
      name: `${chain.charAt(0).toUpperCase() + chain.slice(1)} ${network}`,
    })

    await this.walletRepository.save(wallet)

    return { wallet, privateKey }
  }

  /**
   * Get user's wallets
   */
  async getUserWallets(userId: string): Promise<Wallet[]> {
    return this.walletRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    })
  }

  /**
   * Get wallet by ID
   */
  async getWalletById(walletId: string, userId: string): Promise<Wallet> {
    const wallet = await this.walletRepository.findOne({
      where: { id: walletId, userId },
    })

    if (!wallet) {
      throw new Error('Wallet not found')
    }

    return wallet
  }

  /**
   * Get decrypted private key (use with caution)
   */
  async getPrivateKey(walletId: string, userId: string): Promise<string> {
    const wallet = await this.getWalletById(walletId, userId)

    if (!wallet.encryptedPrivateKey) {
      throw new Error('Private key not available')
    }

    return decryptData(wallet.encryptedPrivateKey)
  }

  /**
   * Update wallet balance
   */
  async updateBalance(walletId: string, balance: string): Promise<void> {
    await this.walletRepository.update({ id: walletId }, { balance })
  }
}
