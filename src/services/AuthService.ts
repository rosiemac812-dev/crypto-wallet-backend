import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../entities/User'
import { AppDataSource } from '../database/datasource'
import { encryptData, decryptData } from '../utils/encryption'

export class AuthService {
  private userRepository = AppDataSource.getRepository(User)
  private jwtSecret = process.env.JWT_SECRET || 'your_secret_key'

  /**
   * Register new user
   */
  async register(email: string, password: string, seedPhrase?: string): Promise<User> {
    // Check if user exists
    const existingUser = await this.userRepository.findOne({ where: { email } })
    if (existingUser) {
      throw new Error('User already exists')
    }

    // Hash password
    const passwordHash = await bcryptjs.hash(password, 10)

    // Encrypt seed phrase if provided
    let encryptedSeedPhrase = null
    if (seedPhrase) {
      encryptedSeedPhrase = encryptData(seedPhrase)
    }

    const user = this.userRepository.create({
      email,
      passwordHash,
      encryptedSeedPhrase,
      seedPhraseConfirmed: !!seedPhrase,
    })

    await this.userRepository.save(user)
    return user
  }

  /**
   * Login user
   */
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const user = await this.userRepository.findOne({ where: { email } })
    if (!user) {
      throw new Error('Invalid email or password')
    }

    const isPasswordValid = await bcryptjs.compare(password, user.passwordHash)
    if (!isPasswordValid) {
      throw new Error('Invalid email or password')
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, this.jwtSecret, {
      expiresIn: '24h',
    })

    return { user, token }
  }

  /**
   * Verify JWT token
   */
  verifyToken(token: string): { userId: string; email: string } {
    try {
      return jwt.verify(token, this.jwtSecret) as { userId: string; email: string }
    } catch (error) {
      throw new Error('Invalid or expired token')
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id: userId } })
  }

  /**
   * Store seed phrase for user
   */
  async storeSeedPhrase(userId: string, seedPhrase: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } })
    if (!user) {
      throw new Error('User not found')
    }

    user.encryptedSeedPhrase = encryptData(seedPhrase)
    user.seedPhraseConfirmed = true

    return this.userRepository.save(user)
  }

  /**
   * Get decrypted seed phrase (use with extreme caution)
   */
  async getSeedPhrase(userId: string): Promise<string> {
    const user = await this.userRepository.findOne({ where: { id: userId } })
    if (!user || !user.encryptedSeedPhrase) {
      throw new Error('Seed phrase not found')
    }

    return decryptData(user.encryptedSeedPhrase)
  }
}
