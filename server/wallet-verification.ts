import { PublicKey } from '@solana/web3.js';
import nacl from 'tweetnacl';
import bs58 from 'bs58';

export interface VerificationChallenge {
  message: string;
  nonce: string;
  timestamp: number;
}

export interface SignatureVerificationResult {
  isValid: boolean;
  publicKey?: PublicKey;
  error?: string;
}

const NONCE_EXPIRATION_MS = 15 * 60 * 1000; // 15 minutes

export function generateVerificationChallenge(walletAddress: string): VerificationChallenge {
  const timestamp = Date.now();
  const nonce = generateNonce();
  
  const message = `G69 Wallet Verification\n\nSign this message to prove you own this wallet.\n\nWallet: ${walletAddress}\nNonce: ${nonce}\nTimestamp: ${timestamp}\n\nThis signature will not trigger any blockchain transaction.`;
  
  return {
    message,
    nonce,
    timestamp,
  };
}

export function verifyWalletSignature(
  walletAddress: string,
  signature: string,
  message: string,
  nonce: string,
  nonceTimestamp: number
): SignatureVerificationResult {
  try {
    if (isNonceExpired(nonceTimestamp)) {
      return {
        isValid: false,
        error: 'Verification challenge expired. Please request a new challenge.',
      };
    }

    const publicKey = new PublicKey(walletAddress);
    
    const messageBytes = new TextEncoder().encode(message);
    const signatureBytes = bs58.decode(signature);
    
    const isValid = nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      publicKey.toBytes()
    );
    
    if (!isValid) {
      return {
        isValid: false,
        error: 'Invalid signature. The signature does not match the wallet address.',
      };
    }
    
    return {
      isValid: true,
      publicKey,
    };
  } catch (error) {
    console.error('[WalletVerification] Signature verification error:', error);
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Signature verification failed',
    };
  }
}

export function isNonceExpired(nonceTimestamp: number): boolean {
  return Date.now() - nonceTimestamp > NONCE_EXPIRATION_MS;
}

function generateNonce(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return bs58.encode(array);
}
