import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm'
import { Wallet } from './Wallet'

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ unique: true })
  email!: string

  @Column()
  passwordHash!: string

  @Column({ type: 'text', nullable: true })
  encryptedSeedPhrase!: string | null

  @Column({ default: false })
  seedPhraseConfirmed!: boolean

  @Column({ type: 'jsonb', default: {} })
  settings!: Record<string, any>

  @OneToMany(() => Wallet, wallet => wallet.user, { cascade: true })
  wallets!: Wallet[]

  @CreateDateColumn()
  createdAt!: Date

  @UpdateDateColumn()
  updatedAt!: Date
}
