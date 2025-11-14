# replit.md

## Overview
Genesis6:9 (G69) is a blockchain-based Real-World Asset (RWA) platform that tokenizes water rights. Each G69 token represents one fluid ounce of physical water, redeemable from the G69-owned Genesis Well in Colebrook, NH. The platform provides a transparent gateway to physical water assets, generating revenue through a 4.2% fee on token purchases and 100% of redemption value. The business model is centered on being a single-well operator with potential for future well acquisitions.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The frontend is a React application utilizing Tailwind CSS and shadcn/ui for a modern and responsive design. It includes an educational "How It Works" modal.

### Technical Implementations
The frontend is built with React, TypeScript, Vite, and Wouter for routing. React Query manages server state. The backend uses Express.js with TypeScript, employing a RESTful API and a layered architecture. Authentication is handled by Passport.js Local Strategy with session management via `express-session` and scrypt-hashed passwords. Zod is used for input validation. PostgreSQL with Drizzle ORM serves as the primary database.

### Feature Specifications
- **Water Quality Testing**: Simulated rigorous water quality standards with 10-parameter laboratory testing, public reporting, and EPA/WHO compliance badges.
- **Dynamic Pricing Algorithm**: A capacity-based formula determines token price, starting at $0.00249/token, with multipliers for Network Capacity (logarithmic), Redemption (linear growth based on 24h TWMA), and Holder (anti-Sybil, capped). This maintains a prepayment discount for tokens while allowing G69 to adjust retail spot prices.
- **Token Supply & Deflationary Model**: Dynamic and uncapped supply; tokens are minted on purchase and burned on redemption. Net deflation occurs when redemptions exceed purchases, linking scarcity to actual utility.
- **Delivery Redemption System**: Allows users to redeem tokens for bottled water delivery. A two-step security flow ensures payment confirmation before token burning.
- **Blockchain Integration**: Operates in a HYBRID MODE supporting both simulation (database-only) and testnet (on-chain Solana) operations for token minting and burning. Client-side burning with server verification. Security layers include wallet signature verification, transaction verification, and emergency compensation for failed burns.
- **Documentation**: Includes a Whitepaper, "How It Works" guide, and Token History dashboard.

### System Design Choices
The system prioritizes security, especially in redemption flows, with multiple verification steps and emergency compensation mechanisms. The dynamic pricing model is designed to prevent manipulation and ensure institutional-grade liquidity. A Real-Time Transparency Dashboard provides public access to key metrics.

### Treasury Fund Mechanism
The platform implements a transparent treasury fund system to acquire additional wells and expand water access.

**Revenue Allocation:**
- 90% of platform fee revenue automatically deposited to treasury fund
- 10% allocated to operating expenses
- Automatic split occurs after every token purchase transaction

**Treasury Wallet:**
- Dedicated Solana testnet wallet: `ATZn2SdypFCyThMjrQNXWbd5v8eqr5VLMEQ6VZ1wGsvs`
- Currently hybrid mode: database tracking with testnet wallet for future on-chain operations
- Will migrate to mainnet for production

**Well Acquisition Process:**
- Next acquisition target: $500,000 (Mountain Spring Well)
- Admin-only endpoint for recording acquisitions: `POST /api/admin/treasury/acquire-well`
- Requires admin role authorization (role-based access control)
- Atomic database transactions prevent overdraft under concurrent operations

**Database Schema:**
- `treasuryConfig`: Single global record tracking wallet address, balance, deposits, withdrawals, revenue allocation percentage, next acquisition target
- `treasuryTransactions`: Complete audit trail of all deposits/withdrawals with source tracking and balance snapshots
- `wellAcquisitions`: Records of purchased wells (name, location, price, GPM, acquisition date, description)

**Security Features:**
- Atomic SQL operations using database-level arithmetic to prevent race conditions
- Balance checks integrated into UPDATE WHERE clause to prevent overdraft
- Admin role-based authorization for acquisition operations
- Complete transaction history for audit and transparency
- Database transactions ensure all-or-nothing consistency

**Public Transparency Dashboard:**
- Available at `/treasury` (public access, no login required)
- Real-time treasury balance and total deposits
- 90/10 revenue split visualization with progress bars
- Well acquisition showcase with purchase details
- Complete transaction history timeline
- Progress indicator toward next acquisition target

## External Dependencies

### Database and Infrastructure
- **Neon Database**: PostgreSQL hosting.
- **Drizzle ORM**: Type-safe database operations.
- **connect-pg-simple**: PostgreSQL session store.

### Authentication
- **Passport.js**: Authentication middleware.
- **express-session**: Session management.
- **Node.js crypto**: Password hashing.
- **Zod**: Input validation.

### Payment Processing
- **Stripe**: Payment gateway for all token purchases and delivery payments.
- **EasyPost API**: For real-time shipping rate calculations in the delivery system.

### Frontend Libraries
- **React**: Core UI library.
- **Wouter**: Client-side routing.
- **React Query**: Server state management.
- **Radix UI**: Headless UI components.
- **Tailwind CSS**: Utility-first CSS framework.
- **React Hook Form**: Form management.

### Development Tools
- **Vite**: Frontend build tool.
- **TypeScript**: Primary programming language.
- **ESBuild**: JavaScript bundler.
- **tsx**: TypeScript execution for development.