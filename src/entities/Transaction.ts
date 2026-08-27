import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm'
import { Wallet } from './Wallet'

export type TransactionStatus = 'pending' | 'confirmed' | 'failed'
export type TransactionType = 'send' | 'receive'

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @ManyToOne(() => Wallet, wallet => wallet.transactions, { onDelete: 'CASCADE' })
  wallet!: Wallet

  @Column()
  walletId!: string

  @Column()
  hash!: string

  @Column({ type: 'enum', enum: ['send', 'receive'] })
  type!: TransactionType

  @Column()
  from!: string

  @Column()
  to!: string

  @Column({ type: 'numeric', precision: 30, scale: 18 })
  amount!: string

  @Column({ type: 'numeric', precision: 30, scale: 18, nullable: true })
  gasUsed!: string | null

  @Column({ type: 'numeric', precision: 30, scale: 18, nullable: true })
  gasFee!: string | null

  @Column({ type: 'enum', enum: ['pending', 'confirmed', 'failed'], default: 'pending' })
  status!: TransactionStatus

  @Column({ nullable: true })
  blockNumber!: number | null

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, any>

  @CreateDateColumn()
  createdAt!: Date
}
