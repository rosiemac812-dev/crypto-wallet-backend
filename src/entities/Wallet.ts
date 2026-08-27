import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm'
import { User } from './User'
import { Transaction } from './Transaction'

export type ChainType = 'ethereum' | 'bitcoin' | 'solana' | 'polygon'
export type NetworkType = 'mainnet' | 'testnet' | 'devnet'

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @ManyToOne(() => User, user => user.wallets, { onDelete: 'CASCADE' })
  user!: User

  @Column()
  userId!: string

  @Column({ type: 'enum', enum: ['ethereum', 'bitcoin', 'solana', 'polygon'] })
  chain!: ChainType

  @Column({ type: 'enum', enum: ['mainnet', 'testnet', 'devnet'] })
  network!: NetworkType

  @Column()
  address!: string

  @Column({ nullable: true })
  publicKey!: string | null

  @Column({ type: 'text', nullable: true })
  encryptedPrivateKey!: string | null

  @Column({ type: 'numeric', precision: 30, scale: 18, default: '0' })
  balance!: string

  @Column({ nullable: true })
  name!: string

  @Column({ default: 0 })
  derivationPath!: number

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, any>

  @OneToMany(() => Transaction, tx => tx.wallet, { cascade: true })
  transactions!: Transaction[]

  @CreateDateColumn()
  createdAt!: Date

  @UpdateDateColumn()
  updatedAt!: Date
}
