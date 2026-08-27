import 'reflect-metadata'
import { DataSource } from 'typeorm'
import dotenv from 'dotenv'
import { User } from '../entities/User'
import { Wallet } from '../entities/Wallet'
import { Transaction } from '../entities/Transaction'

dotenv.config()

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/crypto_wallet'

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: DATABASE_URL,
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Wallet, Transaction],
  migrations: ['src/database/migrations/**/*.ts'],
  subscribers: [],
})
