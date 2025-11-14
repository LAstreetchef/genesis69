import { Connection, Keypair, PublicKey, SystemProgram, Transaction, TransactionInstruction, sendAndConfirmTransaction } from '@solana/web3.js';
import bs58 from 'bs58';

/**
 * Water Quality Attestation Service
 * 
 * Commits water quality test hashes to Solana blockchain for immutable public verification.
 * Uses transaction memos to store hash + metadata on-chain.
 */

export interface AttestationMetadata {
  testId: string;
  testDate: string;
  labName: string;
  overallGrade: string;
  hash: string;
}

export interface AttestationResult {
  success: boolean;
  signature?: string;
  slot?: number;
  error?: string;
}

/**
 * Gets Solana connection based on environment
 */
function getSolanaConnection(): Connection {
  const rpcUrl = process.env.VITE_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
  return new Connection(rpcUrl, 'confirmed');
}

/**
 * Gets admin wallet keypair for signing attestation transactions
 */
function getAdminWallet(): Keypair {
  // In production, this should come from a secure key management system
  // For now, using a testnet wallet from environment variable
  const privateKeyString = process.env.SOLANA_ADMIN_PRIVATE_KEY;
  
  if (!privateKeyString) {
    throw new Error('SOLANA_ADMIN_PRIVATE_KEY environment variable not set');
  }
  
  try {
    // Support both base58 and JSON array formats
    let privateKeyBytes: Uint8Array;
    
    if (privateKeyString.startsWith('[')) {
      // JSON array format: [1,2,3,...]
      const keyArray = JSON.parse(privateKeyString);
      privateKeyBytes = new Uint8Array(keyArray);
    } else {
      // Base58 format
      privateKeyBytes = bs58.decode(privateKeyString);
    }
    
    return Keypair.fromSecretKey(privateKeyBytes);
  } catch (error) {
    throw new Error(`Failed to parse SOLANA_ADMIN_PRIVATE_KEY: ${error}`);
  }
}

/**
 * Creates a memo instruction with attestation data
 */
function createMemoInstruction(data: string): TransactionInstruction {
  return new TransactionInstruction({
    keys: [],
    programId: new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr'), // Memo program
    data: Buffer.from(data, 'utf8'),
  });
}

/**
 * Commits water quality test attestation to Solana blockchain
 * 
 * @param metadata - Test metadata and hash to commit
 * @returns Attestation result with transaction signature and slot
 */
export async function commitAttestation(metadata: AttestationMetadata): Promise<AttestationResult> {
  try {
    const connection = getSolanaConnection();
    const wallet = getAdminWallet();
    
    // Create attestation payload for memo
    const attestation = {
      type: 'G69_WATER_QUALITY_TEST',
      version: 1,
      testId: metadata.testId,
      testDate: metadata.testDate,
      labName: metadata.labName,
      grade: metadata.overallGrade,
      hash: metadata.hash,
      timestamp: new Date().toISOString(),
    };
    
    const memoData = JSON.stringify(attestation);
    
    // Validate memo size (max 566 bytes for Solana memo)
    if (Buffer.byteLength(memoData, 'utf8') > 566) {
      // If too large, create abbreviated version
      const abbreviatedAttestation = {
        type: 'G69_WQ_TEST',
        v: 1,
        id: metadata.testId,
        hash: metadata.hash,
        date: metadata.testDate,
        grade: metadata.overallGrade,
      };
      const abbreviatedMemo = JSON.stringify(abbreviatedAttestation);
      
      if (Buffer.byteLength(abbreviatedMemo, 'utf8') > 566) {
        throw new Error('Attestation data too large even after abbreviation');
      }
      
      return await sendAttestationTransaction(connection, wallet, abbreviatedMemo);
    }
    
    return await sendAttestationTransaction(connection, wallet, memoData);
    
  } catch (error) {
    console.error('Attestation commitment failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Sends attestation transaction to Solana
 */
async function sendAttestationTransaction(
  connection: Connection,
  wallet: Keypair,
  memoData: string
): Promise<AttestationResult> {
  try {
    const transaction = new Transaction();
    
    // Add memo instruction with attestation data
    transaction.add(createMemoInstruction(memoData));
    
    // Add a small SOL transfer to self to make transaction unique and fund the memo
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: wallet.publicKey,
        toPubkey: wallet.publicKey,
        lamports: 1000, // 0.000001 SOL
      })
    );
    
    // Send and confirm transaction
    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [wallet],
      {
        commitment: 'confirmed',
        preflightCommitment: 'confirmed',
      }
    );
    
    // Get slot number
    const confirmedTx = await connection.getTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0,
    });
    
    const slot = confirmedTx?.slot;
    
    console.log(`Water quality attestation committed: ${signature} (slot: ${slot})`);
    
    return {
      success: true,
      signature,
      slot,
    };
    
  } catch (error) {
    console.error('Transaction send failed:', error);
    throw error;
  }
}

/**
 * Verifies an attestation exists on-chain
 * 
 * @param signature - Transaction signature to verify
 * @returns Verification result with attestation data if found
 */
export async function verifyAttestation(signature: string): Promise<{
  verified: boolean;
  attestation?: any;
  error?: string;
}> {
  try {
    const connection = getSolanaConnection();
    
    const transaction = await connection.getTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0,
    });
    
    if (!transaction) {
      return {
        verified: false,
        error: 'Transaction not found',
      };
    }
    
    // Extract memo data from transaction
    // Handle both versioned and legacy transactions
    const message = transaction.transaction.message;
    const memoProgram = new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');
    
    let memoData: string | null = null;
    
    // Check for legacy transaction instructions first
    if ('instructions' in message) {
      // Legacy transaction
      const legacyInstructions = (message as any).instructions;
      for (const ix of legacyInstructions) {
        if (ix.programId.equals(memoProgram)) {
          memoData = ix.data.toString('utf8');
          break;
        }
      }
    } else if ('compiledInstructions' in message) {
      // Versioned transaction
      const compiledInstructions = message.compiledInstructions;
      for (const ix of compiledInstructions) {
        const programId = message.staticAccountKeys[ix.programIdIndex];
        if (programId.equals(memoProgram)) {
          memoData = Buffer.from(ix.data).toString('utf8');
          break;
        }
      }
    }
    
    if (!memoData) {
      return {
        verified: false,
        error: 'No memo instruction found in transaction',
      };
    }
    
    // Decode attestation
    const attestation = JSON.parse(memoData);
    
    return {
      verified: true,
      attestation,
    };
    
  } catch (error) {
    console.error('Verification failed:', error);
    return {
      verified: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
