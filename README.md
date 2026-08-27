# Crypto Wallet Backend

A secure, multi-chain cryptocurrency wallet backend built with Node.js, Express, TypeScript, and PostgreSQL.

## Features

✅ **Multi-Chain Support** - Ethereum, Bitcoin, Solana, Polygon  
✅ **Mainnet & Testnet** - Support for both networks  
✅ **Seed Phrase Management** - BIP39 mnemonic generation and import  
✅ **Encrypted Storage** - AES-256-GCM encryption for private keys  
✅ **JWT Authentication** - Secure user authentication  
✅ **Transaction Management** - Send/receive transactions  
✅ **Balance Tracking** - Real-time balance updates  
✅ **TypeScript** - Type-safe code  

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with TypeORM
- **Crypto**: ethers.js, bitcoinjs-lib, @solana/web3.js
- **Authentication**: JWT
- **Encryption**: Node.js crypto (AES-256-GCM)

## Prerequisites

- Node.js 16+
- PostgreSQL 12+
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone https://github.com/rosiemac812-dev/crypto-wallet-backend.git
cd crypto-wallet-backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```
DATABASE_URL=postgresql://user:password@localhost:5432/crypto_wallet
JWT_SECRET=your_secret_key_here
ETHEREUM_MAINNET_RPC=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
ETHEREUM_SEPOLIA_RPC=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
SOLANA_MAINNET_RPC=https://api.mainnet-beta.solana.com
SOLANA_DEVNET_RPC=https://api.devnet.solana.com
POLYGON_MAINNET_RPC=https://polygon-rpc.com
POLYGON_MUMBAI_RPC=https://rpc-mumbai.maticvigil.com
ENCRYPTION_KEY=your_32_character_encryption_key
PORT=3000
NODE_ENV=development
```

4. Create PostgreSQL database:
```bash
createdb crypto_wallet
```

5. Run migrations:
```bash
npm run migrate
```

## Running the Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

Server runs on `http://localhost:3000`

## API Endpoints

### Authentication

**Register**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password",
  "seedPhrase": "optional 12-word seed phrase"
}
```

**Login**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password"
}
```

**Generate Seed Phrase**
```bash
POST /api/auth/generate-seed
Content-Type: application/json

{
  "strength": 128  // or 256 for 24 words
}
```

**Validate Seed Phrase**
```bash
POST /api/auth/validate-seed
Content-Type: application/json

{
  "seedPhrase": "word word word..."
}
```

### Wallets

**Create Wallet**
```bash
POST /api/wallet/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "seedPhrase": "12-word seed phrase",
  "chain": "ethereum",  // ethereum, bitcoin, solana, polygon
  "network": "mainnet"  // mainnet, testnet, devnet
}
```

**Get All Wallets**
```bash
GET /api/wallet
Authorization: Bearer <token>
```

**Get Wallet by ID**
```bash
GET /api/wallet/:id
Authorization: Bearer <token>
```

**Update Wallet Balance**
```bash
PATCH /api/wallet/:id/balance
Authorization: Bearer <token>
Content-Type: application/json

{
  "balance": "1.5"
}
```

### Transactions

**Send Transaction**
```bash
POST /api/transactions/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "walletId": "wallet-uuid",
  "to": "0x...",
  "amount": "0.5",
  "rpcUrl": "https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY"
}
```

**Get Wallet Transactions**
```bash
GET /api/transactions/wallet/:walletId
Authorization: Bearer <token>
```

**Update Transaction Status**
```bash
PATCH /api/transactions/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "confirmed",
  "blockNumber": 12345
}
```

## Security Considerations

⚠️ **IMPORTANT:**

1. **Never expose private keys** - They are encrypted with AES-256-GCM
2. **Use strong ENCRYPTION_KEY** - Must be 32 characters
3. **Rotate JWT_SECRET** - Change in production
4. **HTTPS Only** - Always use HTTPS in production
5. **Rate Limiting** - Add rate limiting middleware for production
6. **Audit Logs** - Log all wallet and transaction operations
7. **Database Backups** - Regular encrypted backups required
8. **Seed Phrase Backup** - Users should backup seed phrases securely

## Project Structure

```
src/
├── database/
│   ├── datasource.ts
│   └── migrations/
├── entities/
│   ├── User.ts
│   ├── Wallet.ts
│   └── Transaction.ts
├── middleware/
│   ├── auth.ts
│   └── errorHandler.ts
├── routes/
│   ├── auth.routes.ts
│   ├── wallet.routes.ts
│   └── transaction.routes.ts
├── services/
│   ├── AuthService.ts
│   ├── WalletService.ts
│   └── TransactionService.ts
├── utils/
│   └── encryption.ts
└── index.ts
```

## License

MIT
