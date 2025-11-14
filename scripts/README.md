# G69 Token Mint Setup

## Create Permanent SPL Token Mint on Solana Testnet

This script creates a permanent G69 SPL Token mint on Solana testnet that will persist and be used for all real token purchases.

### Prerequisites

Make sure your `SOLANA_MINT_KEYPAIR` secret is set in Replit Secrets with your mint authority keypair that has sufficient SOL for gas fees (at least 0.01 SOL).

### Run the Script

```bash
tsx scripts/create-permanent-mint.ts
```

### What It Does

1. Loads your mint authority keypair from `SOLANA_MINT_KEYPAIR` environment variable
2. Creates a new SPL Token mint on Solana testnet with:
   - 9 decimals (1 G69 token = 1 fluid ounce of water)
   - You as the mint authority
   - No freeze authority (tokens freely transferable)
3. Saves the mint address to `.g69-token-config.json`
4. Prints the Solana Explorer link to verify the mint

### After Running

1. Verify the mint exists on Solana Explorer (link will be printed)
2. Restart your application (`npm run dev`)
3. Test a token purchase - it will now mint real SPL tokens on-chain!

### Note

This only needs to be run **once**. The mint address will be saved to `.g69-token-config.json` and persist permanently on Solana testnet.

---

## Add Token Metadata

This script adds display metadata (name, symbol) to your G69 token so it shows properly in wallets like Phantom instead of "Unknown Token".

### Prerequisites

- Must have already created the mint using `create-permanent-mint.ts`
- `SOLANA_MINT_KEYPAIR` secret must be set
- At least 0.01 SOL for transaction fees

### Run the Script

```bash
tsx scripts/add-token-metadata.ts
```

### What It Does

1. Loads the mint address from `.g69-token-config.json`
2. Creates a Metaplex Token Metadata account with:
   - Name: "Genesis69"
   - Symbol: "G69"
   - Description: "Real-world water rights tokenization platform"
3. Associates this metadata with your SPL token mint on-chain

### After Running

1. Wait a few moments for the blockchain to propagate
2. Refresh your Phantom wallet
3. Your tokens should now display as "Genesis69 (G69)" instead of "Unknown Token"

### Note

This also only needs to be run **once**. The metadata is stored on-chain and will persist permanently.
