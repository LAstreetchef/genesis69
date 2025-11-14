import {
  Connection,
  Keypair,
  PublicKey,
  clusterApiUrl
} from '@solana/web3.js';
import {
  getOrCreateAssociatedTokenAccount,
  mintTo,
  burn,
  TOKEN_PROGRAM_ID
} from '@solana/spl-token';
import fs from 'fs';
import path from 'path';

const NETWORK = process.env.SOLANA_NETWORK || 'testnet';
const RPC_ENDPOINT = NETWORK === 'mainnet' 
  ? (process.env.SOLANA_RPC_ENDPOINT || clusterApiUrl('mainnet-beta'))
  : NETWORK === 'testnet'
  ? (process.env.SOLANA_RPC_ENDPOINT || 'https://api.testnet.solana.com')
  : clusterApiUrl('devnet');

export class SolanaMintService {
  private connection: Connection;
  private mintAuthority: Keypair;
  private g69Mint: PublicKey;
  
  constructor() {
    this.connection = new Connection(RPC_ENDPOINT, 'confirmed');
    
    // Load mint authority keypair from environment variable (production-safe)
    // Falls back to filesystem for local development only
    let keypairData: number[];
    
    if (process.env.SOLANA_MINT_KEYPAIR) {
      // Production: Load from secure environment variable
      console.log('[SolanaMintService] Loading keypair from SOLANA_MINT_KEYPAIR environment variable');
      const keypairString = process.env.SOLANA_MINT_KEYPAIR.trim();
      
      // Handle both raw JSON array and base64-encoded formats
      if (keypairString.startsWith('[')) {
        // Raw JSON array format: [1,2,3,...]
        console.log('[SolanaMintService] Detected raw JSON array format');
        keypairData = JSON.parse(keypairString);
      } else {
        // Base64-encoded format
        console.log('[SolanaMintService] Detected base64-encoded format');
        const keypairBuffer = Buffer.from(keypairString, 'base64');
        keypairData = JSON.parse(keypairBuffer.toString('utf-8'));
      }
    } else {
      // Development: Fall back to filesystem (NOT SECURE FOR PRODUCTION)
      console.warn('[SolanaMintService] WARNING: Loading keypair from filesystem (development only)');
      const keypairPath = path.join(process.cwd(), '.solana-keypair.json');
      
      if (!fs.existsSync(keypairPath)) {
        throw new Error(
          'Mint authority keypair not found. Either:\n' +
          '1. For production: Set SOLANA_MINT_KEYPAIR environment variable\n' +
          '2. For development: Run: tsx server/solana-deploy.ts create'
        );
      }
      
      keypairData = JSON.parse(fs.readFileSync(keypairPath, 'utf-8'));
    }
    
    this.mintAuthority = Keypair.fromSecretKey(new Uint8Array(keypairData));
    
    // Load G69 mint address from environment variable or config file
    // Default to testnet mint: GBWjWtcfohYqRYdA8M5iGAQuW4iSEoZWBxjC7LeKNRR3
    if (process.env.VITE_G69_MINT_ADDRESS) {
      this.g69Mint = new PublicKey(process.env.VITE_G69_MINT_ADDRESS);
    } else if (process.env.G69_MINT_ADDRESS) {
      this.g69Mint = new PublicKey(process.env.G69_MINT_ADDRESS);
    } else {
      const tokenConfigPath = path.join(process.cwd(), '.g69-token-config.json');
      if (fs.existsSync(tokenConfigPath)) {
        const tokenConfig = JSON.parse(fs.readFileSync(tokenConfigPath, 'utf-8'));
        this.g69Mint = new PublicKey(tokenConfig.mintAddress);
      } else {
        // Default to testnet mint address
        console.warn('[SolanaMintService] Using default testnet G69 mint address');
        this.g69Mint = new PublicKey('GBWjWtcfohYqRYdA8M5iGAQuW4iSEoZWBxjC7LeKNRR3');
      }
    }
    
    console.log('[SolanaMintService] Initialized');
    console.log('[SolanaMintService] Network:', NETWORK);
    console.log('[SolanaMintService] G69 Mint:', this.g69Mint.toString());
    console.log('[SolanaMintService] Authority:', this.mintAuthority.publicKey.toString());
  }
  
  async mintToWallet(walletAddress: string, amount: number): Promise<string> {
    const maxRetries = 3;
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const destinationWallet = new PublicKey(walletAddress);
        
        console.log(`[Mint] Attempt ${attempt}/${maxRetries} - Destination:`, destinationWallet.toString());
        console.log('[Mint] Amount:', amount, 'tokens');
        
        const tokenAccount = await getOrCreateAssociatedTokenAccount(
          this.connection,
          this.mintAuthority,
          this.g69Mint,
          destinationWallet
        );
        
        const signature = await mintTo(
          this.connection,
          this.mintAuthority,
          this.g69Mint,
          tokenAccount.address,
          this.mintAuthority,
          amount * Math.pow(10, 9)
        );
        
        console.log('[Mint] Success! Signature:', signature);
        console.log('[Mint] Token Account:', tokenAccount.address.toString());
        
        return signature;
      } catch (error: any) {
        lastError = error;
        console.error(`[Mint] Attempt ${attempt}/${maxRetries} failed:`, error.message);
        
        if (attempt < maxRetries) {
          const delay = attempt * 1000;
          console.log(`[Mint] Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    // All retries failed - log critical error
    console.error('[CRITICAL] Mint failed after all retries:', lastError);
    console.error('[CRITICAL] Wallet:', walletAddress, 'Amount:', amount);
    
    throw new Error(`Failed to mint tokens after ${maxRetries} attempts: ${lastError?.message}`);
  }
  
  async burnFromWallet(walletAddress: string, amount: number): Promise<string> {
    try {
      const ownerWallet = new PublicKey(walletAddress);
      
      console.log('[Burn] Owner:', ownerWallet.toString());
      console.log('[Burn] Amount:', amount, 'tokens');
      
      const tokenAccount = await getOrCreateAssociatedTokenAccount(
        this.connection,
        this.mintAuthority,
        this.g69Mint,
        ownerWallet
      );
      
      const signature = await burn(
        this.connection,
        this.mintAuthority,
        tokenAccount.address,
        this.g69Mint,
        this.mintAuthority,
        amount * Math.pow(10, 9)
      );
      
      console.log('[Burn] Success! Signature:', signature);
      
      return signature;
    } catch (error: any) {
      console.error('[Burn] Error:', error);
      throw new Error(`Failed to burn tokens: ${error.message}`);
    }
  }
  
  getG69MintAddress(): string {
    return this.g69Mint.toString();
  }
  
  getMintAuthorityAddress(): string {
    return this.mintAuthority.publicKey.toString();
  }
}

let mintServiceInstance: SolanaMintService | null = null;

export function getMintService(): SolanaMintService {
  if (!mintServiceInstance) {
    try {
      mintServiceInstance = new SolanaMintService();
    } catch (error: any) {
      console.error('[getMintService] Failed to initialize:', error.message);
      throw error;
    }
  }
  return mintServiceInstance;
}
