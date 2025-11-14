import { Connection, PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import { AnchorProvider, Program } from '@coral-xyz/anchor';
import BN from 'bn.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createBurnInstruction } from '@solana/spl-token';
import type { WalletContextState } from '@solana/wallet-adapter-react';

// Genesis69 Program ID (deployed on testnet)
// Can be configured via VITE_SOLANA_PROGRAM_ID environment variable
const PROGRAM_ID_STRING = import.meta.env.VITE_SOLANA_PROGRAM_ID || '5FFerKgxpYiwc1CcXvh1XfhXnjdB1UJqsBaLhAZXhWxP';
export const GENESIS69_PROGRAM_ID = new PublicKey(PROGRAM_ID_STRING);

// Solana RPC endpoint - uses mainnet if VITE_SOLANA_NETWORK=mainnet, otherwise testnet
const NETWORK = import.meta.env.VITE_SOLANA_NETWORK || 'testnet';
const DEFAULT_RPC = NETWORK === 'mainnet' 
  ? 'https://api.mainnet-beta.solana.com'
  : 'https://api.testnet.solana.com';

export const RPC_ENDPOINT = import.meta.env.VITE_SOLANA_RPC_ENDPOINT || DEFAULT_RPC;
export const SOLANA_NETWORK = NETWORK;

// Genesis69 IDL (Interface Definition Language)
// Note: address is dynamically set from env var to match GENESIS69_PROGRAM_ID
const GENESIS69_IDL = {
  address: PROGRAM_ID_STRING,
  version: "0.1.0",
  name: "genesis69",
  metadata: {
    address: PROGRAM_ID_STRING
  },
  instructions: [
    {
      name: "initialize",
      discriminator: [175, 175, 109, 31, 13, 152, 155, 237],
      accounts: [
        { name: "globalState", isMut: true, isSigner: false },
        { name: "platformVault", isMut: false, isSigner: false },
        { name: "authority", isMut: true, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false }
      ],
      args: []
    },
    {
      name: "mintTokens",
      accounts: [
        { name: "g69Mint", isMut: true, isSigner: false },
        { name: "userTokenAccount", isMut: true, isSigner: false },
        { name: "mintAuthority", isMut: false, isSigner: false },
        { name: "globalState", isMut: true, isSigner: false },
        { name: "user", isMut: true, isSigner: true },
        { name: "tokenProgram", isMut: false, isSigner: false },
        { name: "associatedTokenProgram", isMut: false, isSigner: false },
        { name: "systemProgram", isMut: false, isSigner: false }
      ],
      args: [
        { name: "amount", type: "u64" },
        { name: "paymentHash", type: { array: ["u8", 32] } }
      ]
    },
    {
      name: "redeemWater",
      accounts: [
        { name: "g69Mint", isMut: true, isSigner: false },
        { name: "userTokenAccount", isMut: true, isSigner: false },
        { name: "wellAccount", isMut: true, isSigner: false },
        { name: "globalState", isMut: true, isSigner: false },
        { name: "user", isMut: false, isSigner: true },
        { name: "tokenProgram", isMut: false, isSigner: false }
      ],
      args: [
        { name: "tokensToBurn", type: "u64" }
      ]
    },
    {
      name: "registerWell",
      accounts: [
        { name: "wellAccount", isMut: true, isSigner: false },
        { name: "owner", isMut: true, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false }
      ],
      args: [
        { name: "flowRateGpm", type: "u32" }
      ]
    },
    {
      name: "voteWell",
      accounts: [
        { name: "voteRecord", isMut: true, isSigner: false },
        { name: "wellAccount", isMut: true, isSigner: false },
        { name: "userTokenAccount", isMut: false, isSigner: false },
        { name: "g69Mint", isMut: false, isSigner: false },
        { name: "globalState", isMut: true, isSigner: false },
        { name: "voter", isMut: true, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false }
      ],
      args: [
        { name: "approve", type: "bool" }
      ]
    },
    {
      name: "getPrice",
      accounts: [
        { name: "globalState", isMut: false, isSigner: false }
      ],
      args: []
    }
  ],
  types: [],
  errors: [
    { code: 6000, name: "InvalidAmount", msg: "Invalid amount: must be greater than 0" },
    { code: 6001, name: "MinimumRedemption", msg: "Minimum redemption is 128 tokens (1 gallon)" },
    { code: 6002, name: "WellNotVerified", msg: "Well is not verified" },
    { code: 6003, name: "NoVotingPower", msg: "No voting power: need G69 tokens to vote" },
    { code: 6004, name: "LocationTooLong", msg: "Location too long (max 200 characters)" },
    { code: 6005, name: "InvalidFlowRate", msg: "Invalid flow rate" }
  ]
};

// Create Solana connection
export function getSolanaConnection(): Connection {
  return new Connection(RPC_ENDPOINT, 'confirmed');
}

// Get program instance
export function getGenesis69Program(wallet: WalletContextState) {
  const connection = getSolanaConnection();
  
  // Create a wallet adapter for Anchor
  const anchorWallet = {
    publicKey: wallet.publicKey!,
    signTransaction: wallet.signTransaction!,
    signAllTransactions: wallet.signAllTransactions!,
  };
  
  const provider = new AnchorProvider(
    connection,
    anchorWallet as any,
    { commitment: 'confirmed' }
  );
  
  // Use 2-parameter constructor: IDL (with address field) and Provider
  return new Program(GENESIS69_IDL as any, provider);
}

// Derive PDAs (Program Derived Addresses)
export function getGlobalStatePDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('global-state')],
    GENESIS69_PROGRAM_ID
  );
}

export function getMintAuthorityPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('mint-authority')],
    GENESIS69_PROGRAM_ID
  );
}

export function getG69MintPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('g69-mint')],
    GENESIS69_PROGRAM_ID
  );
}

export function getWellAccountPDA(owner: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('well'), owner.toBuffer()],
    GENESIS69_PROGRAM_ID
  );
}

export function getVoteRecordPDA(wellAccount: PublicKey, voter: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('vote'), wellAccount.toBuffer(), voter.toBuffer()],
    GENESIS69_PROGRAM_ID
  );
}

// Solana Service - Blockchain Operations
export class SolanaService {
  private connection: Connection;
  private wallet: WalletContextState;
  private simulationMode: boolean;
  
  constructor(wallet: WalletContextState, simulationMode = true) {
    this.connection = getSolanaConnection();
    this.wallet = wallet;
    // Use simulation mode until smart contract is deployed
    this.simulationMode = simulationMode;
  }
  
  /**
   * Initialize Genesis69 program (one-time setup)
   * Must be called by authority wallet before any other operations
   */
  async initializeProgram(): Promise<string> {
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }
    
    const program = getGenesis69Program(this.wallet);
    const [globalState] = getGlobalStatePDA();
    
    // Platform vault is the authority wallet for now (can be changed later)
    const platformVault = this.wallet.publicKey;
    
    console.log('[Initialize] Global State PDA:', globalState.toString());
    console.log('[Initialize] Platform Vault:', platformVault.toString());
    console.log('[Initialize] Authority:', this.wallet.publicKey.toString());
    
    const tx = await program.methods
      .initialize()
      .accounts({
        globalState,
        platformVault,
        authority: this.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    
    console.log('[Initialize] Program initialized successfully:', tx);
    return tx;
  }
  
  /**
   * Get user's G69 token balance from blockchain (or database in simulation mode)
   */
  async getG69Balance(mintAddress: PublicKey): Promise<number> {
    if (!this.wallet.publicKey) return 0;
    
    // SIMULATION MODE: Balance is tracked in database via /api/tokens/user
    if (this.simulationMode) {
      console.log('[Simulation] Balance tracked in database, use /api/tokens/user');
      return 0; // Return 0 here, Token Dashboard will fetch from database
    }
    
    try {
      const tokenAccount = await getAssociatedTokenAddress(
        mintAddress,
        this.wallet.publicKey
      );
      
      const balance = await this.connection.getTokenAccountBalance(tokenAccount);
      return parseInt(balance.value.amount);
    } catch (error) {
      console.log('Token account not found, balance is 0:', error);
      return 0;
    }
  }
  
  /**
   * Mint G69 tokens on blockchain (called after Stripe payment)
   */
  async mintTokens(
    mintAddress: PublicKey,
    amount: number,
    paymentHash: Uint8Array
  ): Promise<string> {
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }
    
    // SIMULATION MODE: Generate fake transaction signature
    if (this.simulationMode) {
      const fakeTxId = `SIM${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log('[Simulation] Mint tokens - fake TX:', fakeTxId);
      console.log('[Simulation] Amount:', amount, 'tokens for wallet:', this.wallet.publicKey.toString());
      return fakeTxId;
    }
    
    console.log('[SolanaService] Getting program...');
    const program = getGenesis69Program(this.wallet);
    console.log('[SolanaService] Program obtained');
    
    console.log('[SolanaService] Getting PDAs...');
    const [globalState] = getGlobalStatePDA();
    const [mintAuthority] = getMintAuthorityPDA();
    console.log('[SolanaService] PDAs:', { globalState: globalState.toString(), mintAuthority: mintAuthority.toString() });
    
    console.log('[SolanaService] Getting user token account...');
    const userTokenAccount = await getAssociatedTokenAddress(
      mintAddress,
      this.wallet.publicKey
    );
    console.log('[SolanaService] User token account:', userTokenAccount.toString());
    
    console.log('[SolanaService] Creating BN amount...');
    const bnAmount = new BN(amount);
    console.log('[SolanaService] BN amount:', bnAmount.toString());
    
    console.log('[SolanaService] Calling program.methods.mintTokens...');
    const tx = await program.methods
      .mintTokens(bnAmount, Array.from(paymentHash))
      .accounts({
        g69Mint: mintAddress,
        userTokenAccount,
        mintAuthority,
        globalState,
        user: this.wallet.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    
    console.log('[SolanaService] Transaction successful:', tx);
    return tx;
  }
  
  /**
   * Burn tokens (simplified version for hybrid mode)
   * Burns tokens from user's account without requiring well owner
   */
  async burnTokens(
    mintAddress: PublicKey,
    amount: number
  ): Promise<string> {
    console.warn('🔥 BURN TOKENS CALLED - VERSION 2.0 - DECIMAL FIX ACTIVE 🔥');
    console.warn('🔥 Input amount:', amount, 'tokens');
    
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }
    
    // SIMULATION MODE: Generate fake burn transaction signature
    if (this.simulationMode) {
      const fakeTxId = `BURN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log('[Simulation] Burn tokens - fake TX:', fakeTxId);
      console.log('[Simulation] Amount:', amount, 'tokens from wallet:', this.wallet.publicKey.toString());
      return fakeTxId;
    }
    
    try {
      const userTokenAccount = await getAssociatedTokenAddress(
        mintAddress,
        this.wallet.publicKey
      );
      
      // Validate input: we expect whole token amounts
      if (!Number.isInteger(amount) || amount <= 0) {
        throw new Error(`Invalid token amount: ${amount}. Must be a positive whole number.`);
      }
      
      // Convert token amount to base units (SPL tokens use 9 decimals)
      // Example: 408 tokens → 408,000,000,000 base units
      const TOKEN_DECIMALS = 9;
      const amountInBaseUnits = BigInt(amount) * BigInt(10 ** TOKEN_DECIMALS);
      
      console.warn('🔥 DECIMAL CONVERSION:');
      console.warn('🔥   Input:', amount, 'tokens');
      console.warn('🔥   Output:', amountInBaseUnits.toString(), 'base units');
      console.warn('🔥   Calculation: Math.round(' + amount + ' × 1,000,000,000) = ' + amountInBaseUnits.toString());
      
      // Create burn instruction
      const ix = createBurnInstruction(
        userTokenAccount,
        mintAddress,
        this.wallet.publicKey,
        amountInBaseUnits
      );
      
      // Create transaction
      const tx = new Transaction().add(ix);
      
      // Get recent blockhash
      const { blockhash, lastValidBlockHeight } = await this.connection.getLatestBlockhash('confirmed');
      tx.recentBlockhash = blockhash;
      tx.feePayer = this.wallet.publicKey;
      
      // Sign and send transaction
      const signed = await this.wallet.signTransaction!(tx);
      const signature = await this.connection.sendRawTransaction(signed.serialize());
      
      // Confirm transaction
      await this.connection.confirmTransaction({
        signature,
        blockhash,
        lastValidBlockHeight
      }, 'confirmed');
      
      return signature;
    } catch (error: any) {
      console.error('Error burning tokens:', error);
      throw new Error(error.message || 'Failed to burn tokens');
    }
  }
  
  /**
   * Burn tokens for water redemption at a specific well (deflationary)
   */
  async redeemWater(
    mintAddress: PublicKey,
    tokensToBurn: number,
    wellOwner: PublicKey
  ): Promise<string> {
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }
    
    const program = getGenesis69Program(this.wallet);
    const [globalState] = getGlobalStatePDA();
    const [wellAccount] = getWellAccountPDA(wellOwner);
    
    const userTokenAccount = await getAssociatedTokenAddress(
      mintAddress,
      this.wallet.publicKey
    );
    
    const tx = await program.methods
      .redeemWater(new BN(tokensToBurn))
      .accounts({
        g69Mint: mintAddress,
        userTokenAccount,
        wellAccount,
        globalState,
        user: this.wallet.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .rpc();
    
    return tx;
  }
  
  /**
   * Register a new water well on blockchain
   */
  async registerWell(flowRateGpm: number): Promise<string> {
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }
    
    const program = getGenesis69Program(this.wallet);
    const [wellAccount] = getWellAccountPDA(this.wallet.publicKey);
    
    const tx = await program.methods
      .registerWell(flowRateGpm)
      .accounts({
        wellAccount,
        owner: this.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    
    return tx;
  }
  
  /**
   * Vote to verify a well (token-weighted voting)
   */
  async voteWell(
    mintAddress: PublicKey,
    wellOwner: PublicKey,
    approve: boolean
  ): Promise<string> {
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }
    
    const program = getGenesis69Program(this.wallet);
    const [globalState] = getGlobalStatePDA();
    const [wellAccount] = getWellAccountPDA(wellOwner);
    const [voteRecord] = getVoteRecordPDA(wellAccount, this.wallet.publicKey);
    
    const userTokenAccount = await getAssociatedTokenAddress(
      mintAddress,
      this.wallet.publicKey
    );
    
    const tx = await program.methods
      .voteWell(approve)
      .accounts({
        voteRecord,
        wellAccount,
        userTokenAccount,
        g69Mint: mintAddress,
        globalState,
        voter: this.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    
    return tx;
  }
  
  /**
   * Get global network statistics from blockchain
   */
  async getNetworkStats(): Promise<{
    totalWells: number;
    tokenHolders: number;
    dailyRedemptions: number;
    basePrice: number;
  } | null> {
    try {
      const program = getGenesis69Program(this.wallet);
      const [globalState] = getGlobalStatePDA();
      
      const state = await (program.account as any).globalState.fetch(globalState);
      
      return {
        totalWells: (state as any).totalWells.toNumber(),
        tokenHolders: (state as any).tokenHolders.toNumber(),
        dailyRedemptions: (state as any).dailyRedemptions.toNumber(),
        basePrice: (state as any).basePrice.toNumber(),
      };
    } catch (error) {
      console.error('Error fetching network stats:', error);
      return null;
    }
  }
  
  /**
   * Get total token supply from blockchain (deflationary tracking)
   */
  async getTotalSupply(mintAddress: PublicKey): Promise<number> {
    try {
      const supply = await this.connection.getTokenSupply(mintAddress);
      return parseInt(supply.value.amount);
    } catch (error) {
      console.error('Error fetching total supply:', error);
      return 0;
    }
  }
}

// Export helper to create service instance
export function createSolanaService(wallet: WalletContextState, simulationMode = true): SolanaService {
  return new SolanaService(wallet, simulationMode);
}

// Static helper to get G69 token balance (for use in components)
export async function getG69TokenBalance(userAddress: PublicKey): Promise<number> {
  const connection = getSolanaConnection();
  const [g69Mint] = getG69MintPDA();
  
  try {
    const tokenAccount = await getAssociatedTokenAddress(
      g69Mint,
      userAddress
    );
    
    const balance = await connection.getTokenAccountBalance(tokenAccount);
    return parseInt(balance.value.amount);
  } catch (error) {
    // Token account doesn't exist yet (user has 0 balance)
    console.log('Token account not found, balance is 0:', error);
    return 0;
  }
}
