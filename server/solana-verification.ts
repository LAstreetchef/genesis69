import { Connection, PublicKey, clusterApiUrl } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';

const NETWORK = process.env.SOLANA_NETWORK || 'testnet';
const RPC_ENDPOINT = NETWORK === 'mainnet' 
  ? (process.env.SOLANA_RPC_ENDPOINT || clusterApiUrl('mainnet-beta'))
  : NETWORK === 'testnet'
  ? (process.env.SOLANA_RPC_ENDPOINT || 'https://api.testnet.solana.com')
  : clusterApiUrl('devnet');

interface BurnVerificationResult {
  isValid: boolean;
  error?: string;
  details?: {
    signature: string;
    amount: number;
    wallet: string;
    mint: string;
    timestamp: number;
  };
}

/**
 * Verifies that a Solana transaction is a valid token burn
 * 
 * @param signature - The transaction signature to verify
 * @param expectedAmount - Expected amount of tokens burned (in base units, not decimals)
 * @param expectedWallet - Expected wallet address that burned tokens
 * @param expectedMint - Expected mint address (G69 token)
 * @returns Verification result with details
 */
export async function verifyBurnTransaction(
  signature: string,
  expectedAmount: number,
  expectedWallet: string,
  expectedMint: string
): Promise<BurnVerificationResult> {
  const connection = new Connection(RPC_ENDPOINT, 'confirmed');
  
  try {
    console.log('[Verification] Checking burn transaction:', signature);
    console.log('[Verification] Expected amount:', expectedAmount);
    console.log('[Verification] Expected wallet:', expectedWallet);
    console.log('[Verification] Expected mint:', expectedMint);
    
    // Step 1: Fetch transaction from blockchain
    const tx = await connection.getTransaction(signature, {
      maxSupportedTransactionVersion: 0,
      commitment: 'confirmed'
    });
    
    if (!tx) {
      return {
        isValid: false,
        error: 'Transaction not found on blockchain'
      };
    }
    
    if (!tx.meta) {
      return {
        isValid: false,
        error: 'Transaction metadata not available'
      };
    }
    
    // Step 2: Check transaction success
    if (tx.meta.err) {
      return {
        isValid: false,
        error: `Transaction failed on-chain: ${JSON.stringify(tx.meta.err)}`
      };
    }
    
    // Step 3: Parse instructions to find burn instruction
    const instructions = tx.transaction.message.compiledInstructions;
    const accountKeys = tx.transaction.message.staticAccountKeys;
    
    let foundBurn = false;
    let burnAmount = 0;
    let burnedTokenAccount: PublicKey | null = null;
    let burnedMint: PublicKey | null = null;
    
    for (const ix of instructions) {
      const programId = accountKeys[ix.programIdIndex];
      
      // Check if this is a token program instruction
      if (programId.equals(TOKEN_PROGRAM_ID)) {
        // Convert instruction data (Uint8Array) to Buffer for parsing
        const dataBuffer = Buffer.from(ix.data);
        const instructionType = dataBuffer[0];
        
        if (instructionType === 8) {
          // This is a burn instruction
          foundBurn = true;
          
          // Parse amount (8 bytes, little-endian, starting at byte 1)
          burnAmount = Number(dataBuffer.readBigUInt64LE(1));
          
          // Get accounts involved in burn instruction
          // Burn instruction format: [source_token_account, mint, authority]
          if (ix.accountKeyIndexes && ix.accountKeyIndexes.length >= 2) {
            burnedTokenAccount = accountKeys[ix.accountKeyIndexes[0]];
            burnedMint = accountKeys[ix.accountKeyIndexes[1]];
          }
          
          console.log('[Verification] Found burn instruction');
          console.log('[Verification] Burn amount from TX:', burnAmount);
          console.log('[Verification] Token account:', burnedTokenAccount?.toString());
          console.log('[Verification] Mint:', burnedMint?.toString());
          
          break;
        }
      }
    }
    
    if (!foundBurn) {
      return {
        isValid: false,
        error: 'No burn instruction found in transaction'
      };
    }
    
    // Step 4: Verify mint matches expected mint
    if (burnedMint && burnedMint.toString() !== expectedMint) {
      return {
        isValid: false,
        error: `Mint mismatch: expected ${expectedMint}, got ${burnedMint.toString()}`
      };
    }
    
    // Step 5: CRITICAL - Verify burned token account belongs to expected wallet
    // Derive the expected associated token account for this wallet + mint
    const expectedWalletPubkey = new PublicKey(expectedWallet);
    const expectedMintPubkey = new PublicKey(expectedMint);
    const expectedTokenAccount = getAssociatedTokenAddressSync(
      expectedMintPubkey,
      expectedWalletPubkey
    );
    
    if (burnedTokenAccount && burnedTokenAccount.toString() !== expectedTokenAccount.toString()) {
      console.error('[Verification] ❌ SECURITY BREACH: Burned token account does not belong to claimed wallet!');
      console.error('[Verification] Expected token account:', expectedTokenAccount.toString());
      console.error('[Verification] Actual burned account:', burnedTokenAccount.toString());
      return {
        isValid: false,
        error: `Token account ownership mismatch: burned account ${burnedTokenAccount.toString()} does not belong to wallet ${expectedWallet}`
      };
    }
    
    console.log('[Verification] ✅ Token account ownership verified');
    
    // Step 6: Verify amount matches (convert expected amount to base units with 9 decimals)
    const expectedAmountBaseUnits = expectedAmount * Math.pow(10, 9);
    
    if (Math.abs(burnAmount - expectedAmountBaseUnits) > 1) {
      return {
        isValid: false,
        error: `Amount mismatch: expected ${expectedAmountBaseUnits}, got ${burnAmount}`
      };
    }
    
    console.log('[Verification] ✅ Transaction verified successfully');
    console.log('[Verification] Signature:', signature);
    console.log('[Verification] Amount:', expectedAmount, 'tokens');
    
    return {
      isValid: true,
      details: {
        signature,
        amount: expectedAmount,
        wallet: expectedWallet,
        mint: expectedMint,
        timestamp: tx.blockTime || Date.now() / 1000
      }
    };
    
  } catch (error: any) {
    console.error('[Verification] Error verifying transaction:', error);
    return {
      isValid: false,
      error: `Verification error: ${error.message}`
    };
  }
}

/**
 * Quick check if a transaction exists and is confirmed on-chain
 */
export async function isTransactionConfirmed(signature: string): Promise<boolean> {
  const connection = new Connection(RPC_ENDPOINT, 'confirmed');
  
  try {
    const status = await connection.getSignatureStatus(signature);
    return status.value !== null && status.value.confirmationStatus === 'confirmed';
  } catch (error) {
    console.error('[Verification] Error checking transaction status:', error);
    return false;
  }
}
