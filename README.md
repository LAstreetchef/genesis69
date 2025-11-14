# Genesis6:9 (G69) - Water Rights Tokenization Platform

![Genesis6:9](g69-logo.svg)

## Overview

Genesis6:9 (G69) is a blockchain-based Real-World Asset (RWA) platform that tokenizes water rights from a pristine 1913 artesian spring. Each G69 token represents one fluid ounce of physical water, redeemable from the G69-owned Genesis Well in Colebrook, NH.

**Current Status**: Public Beta - Operating in hybrid mode (simulation + Solana testnet)

## Key Features

### Core Functionality
- **Token Minting & Burning**: Dynamic supply based on purchases and redemptions
- **Capacity-Based Pricing**: Sophisticated algorithm balancing network capacity, redemption demand, and holder count
- **Delivery Redemption System**: Two-step security flow for converting tokens to bottled water delivery
- **Treasury Fund**: Automatic 90/10 revenue split for well acquisition and operations
- **Public Transparency Dashboard**: Real-time treasury balance, well acquisitions, and transaction history

### Water Quality & Testing
- 10-parameter laboratory testing with EPA/WHO compliance
- Real-time quality monitoring dashboard
- Public reporting of all test results
- pH 7.2-7.6, TDS 80 ppm, zero contaminants

### Blockchain Integration
- **Hybrid Mode**: Database-only simulation + Solana testnet operations
- Client-side burning with server verification
- Wallet signature verification and transaction validation
- Emergency compensation for failed burns

## Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for build tooling
- **Wouter** for routing
- **TanStack Query** (React Query) for server state management
- **Tailwind CSS** + **shadcn/ui** for styling
- **Radix UI** for accessible components

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** with Drizzle ORM
- **Passport.js** for authentication (local strategy with scrypt-hashed passwords)
- **express-session** for session management
- **Zod** for input validation

### Blockchain & Payments
- **Solana Web3.js** for blockchain operations
- **@metaplex-foundation** for SPL token metadata
- **Stripe** for payment processing
- **EasyPost API** for shipping rate calculations

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # Utilities and helpers
│   │   └── pages/         # Page components
├── server/                 # Backend Express application
│   ├── routes.ts          # API route definitions
│   ├── storage.ts         # Database interface layer
│   └── vite.ts            # Vite dev server integration
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Database schema and Zod validators
└── scripts/               # Utility scripts

```

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Stripe account (for payments)
- Solana wallet (for blockchain operations)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/genesis69.git
cd genesis69
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file with the following:
```env
# Database
DATABASE_URL=your_postgresql_connection_string

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key

# Session
SESSION_SECRET=your_secure_random_string

# Solana (optional for testnet operations)
SOLANA_RPC_URL=https://api.devnet.solana.com
```

4. Run database migrations:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Key Documentation

- **[Whitepaper](client/src/pages/whitepaper.tsx)**: Comprehensive platform overview and tokenomics
- **[Design Guidelines](design_guidelines.md)**: UI/UX design principles and component specifications
- **[Blockchain Minting Setup](BLOCKCHAIN_MINTING_SETUP.md)**: Guide for SPL token deployment
- **[DEX Integration Status](DEX_INTEGRATION_STATUS.md)**: Decentralized exchange integration progress
- **[Mainnet Deployment](MAINNET_DEPLOYMENT.md)**: Production deployment checklist
- **[Stripe Webhook Setup](STRIPE_WEBHOOK_SETUP.md)**: Payment integration configuration

## Business Model

- **Revenue**: 4.2% fee on token purchases + 100% of redemption value
- **Treasury Allocation**: 90% to well acquisition fund, 10% to operations
- **Strategy**: Single-well operator with transparent expansion path

## Security Features

- Multi-step verification for redemptions
- Database-level atomic operations to prevent race conditions
- Role-based authorization for admin operations
- Secure password hashing with scrypt
- Session-based authentication with PostgreSQL store
- Input validation with Zod schemas

## Development

### Available Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio for database management

### Testing

The platform operates in hybrid mode, allowing testing of blockchain features without mainnet deployment:
- Database-tracked balances for instant feedback
- Solana testnet integration for real blockchain testing
- Simulation mode for all core features

## Deployment

See [MAINNET_DEPLOYMENT.md](MAINNET_DEPLOYMENT.md) for detailed production deployment instructions.

## Contributing

This is a proprietary platform. For inquiries, please contact the Genesis6:9 team.

## License

All rights reserved. This project is not licensed for public use or modification.

## Inspiration

Named after Genesis 6:9 - "Noah was a righteous man, blameless among the people of his time, and he walked faithfully with God."

Just as Noah stewarded life through the flood, Genesis6:9 stewards pristine water—a covenant of purity in an age of contamination.

---

**Version**: 1.1  
**Last Updated**: November 2025  
**Contact**: [Your contact information]
