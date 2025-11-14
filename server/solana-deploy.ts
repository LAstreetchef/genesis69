import {
  Connection,
  Keypair,
  PublicKey,
  clusterApiUrl,
  LAMPORTS_PER_SOL
} from '@solana/web3.js';
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  burn,
  getAccount,
  getMint,
  TOKEN_PROGRAM_ID
} from '@solana/spl-token';
import fs from 'fs';
import path from 'path';

const NETWORK = process.env.SOLANA_NETWORK || 'devnet';
const RPC_ENDPOINT = NETWORK === 'mainnet' 
  ? (process.env.SOLANA_RPC_ENDPOINT || clusterApiUrl('mainnet-beta'))
  : clusterApiUrl('devnet');

export class SolanaTokenDeployer {
  private connection: Connection;
  private payer: Keypair;
  
  constructor(payerKeypair?: Keypair) {
    this.connection = new Connection(RPC_ENDPOINT, 'confirmed');
    
    if (payerKeypair) {
      this.payer = payerKeypair;
    } else {
      this.payer = this.loadOrCreateKeypair();
    }
  }
  
  private loadOrCreateKeypair(): Keypair {
    const keypairPath = path.join(process.cwd(), '.solana-keypair.json');
    
    if (fs.existsSync(keypairPath)) {
      const keypairData = JSON.parse(fs.readFileSync(keypairPath, 'utf-8'));
      return Keypair.fromSecretKey(new Uint8Array(keypairData));
    } else {
      const newKeypair = Keypair.generate();
      fs.writeFileSync(
        keypairPath, 
        JSON.stringify(Array.from(newKeypair.secretKey)),
        'utf-8'
      );
      console.log('🔑 New keypair generated and saved to .solana-keypair.json');
      console.log('📍 Public Key:', newKeypair.publicKey.toString());
      return newKeypair;
    }
  }
  
  async checkBalance(): Promise<number> {
    const balance = await this.connection.getBalance(this.payer.publicKey);
    console.log(`💰 Balance: ${balance / LAMPORTS_PER_SOL} SOL`);
    return balance;
  }
  
  async requestAirdrop(amount: number = 2): Promise<void> {
    if (NETWORK === 'mainnet') {
      throw new Error('Cannot airdrop on mainnet');
    }
    
    console.log(`🚁 Requesting ${amount} SOL airdrop...`);
    const signature = await this.connection.requestAirdrop(
      this.payer.publicKey,
      amount * LAMPORTS_PER_SOL
    );
    
    await this.connection.confirmTransaction(signature);
    console.log('✅ Airdrop confirmed');
    await this.checkBalance();
  }
  
  async createG69Token(): Promise<PublicKey> {
    console.log('\n🚀 Creating G69 SPL Token...');
    console.log('Network:', NETWORK);
    console.log('Payer:', this.payer.publicKey.toString());
    
    const decimals = 9;
    const mintAuthority = this.payer.publicKey;
    const freezeAuthority = this.payer.publicKey;
    
    const mint = await createMint(
      this.connection,
      this.payer,
      mintAuthority,
      freezeAuthority,
      decimals
    );
    
    console.log('✅ G69 Token Created!');
    console.log('📍 Mint Address:', mint.toString());
    console.log('🔢 Decimals:', decimals);
    console.log('👤 Mint Authority:', mintAuthority.toString());
    
    const tokenConfigPath = path.join(process.cwd(), '.g69-token-config.json');
    fs.writeFileSync(
      tokenConfigPath,
      JSON.stringify({
        network: NETWORK,
        mintAddress: mint.toString(),
        decimals,
        mintAuthority: mintAuthority.toString(),
        createdAt: new Date().toISOString()
      }, null, 2)
    );
    
    console.log('💾 Token config saved to .g69-token-config.json');
    return mint;
  }
  
  async mintTokens(
    mintAddress: PublicKey,
    destinationWallet: PublicKey,
    amount: number
  ): Promise<string> {
    console.log(`\n🪙 Minting ${amount} G69 tokens...`);
    
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.payer,
      mintAddress,
      destinationWallet
    );
    
    const signature = await mintTo(
      this.connection,
      this.payer,
      mintAddress,
      tokenAccount.address,
      this.payer,
      amount * Math.pow(10, 9)
    );
    
    console.log('✅ Tokens minted!');
    console.log('📍 Signature:', signature);
    console.log('🏦 Token Account:', tokenAccount.address.toString());
    
    return signature;
  }
  
  async burnTokens(
    mintAddress: PublicKey,
    ownerWallet: PublicKey,
    amount: number
  ): Promise<string> {
    console.log(`\n🔥 Burning ${amount} G69 tokens...`);
    
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.payer,
      mintAddress,
      ownerWallet
    );
    
    const signature = await burn(
      this.connection,
      this.payer,
      tokenAccount.address,
      mintAddress,
      this.payer,
      amount * Math.pow(10, 9)
    );
    
    console.log('✅ Tokens burned!');
    console.log('📍 Signature:', signature);
    
    return signature;
  }
  
  async getTokenInfo(mintAddress: PublicKey): Promise<void> {
    console.log('\n📊 Token Information:');
    
    const mintInfo = await getMint(this.connection, mintAddress);
    
    console.log('Mint Address:', mintAddress.toString());
    console.log('Supply:', Number(mintInfo.supply) / Math.pow(10, mintInfo.decimals));
    console.log('Decimals:', mintInfo.decimals);
    console.log('Mint Authority:', mintInfo.mintAuthority?.toString() || 'None');
    console.log('Freeze Authority:', mintInfo.freezeAuthority?.toString() || 'None');
  }
  
  async getBalance(
    mintAddress: PublicKey,
    walletAddress: PublicKey
  ): Promise<number> {
    try {
      const tokenAccount = await getOrCreateAssociatedTokenAccount(
        this.connection,
        this.payer,
        mintAddress,
        walletAddress
      );
      
      const accountInfo = await getAccount(this.connection, tokenAccount.address);
      const balance = Number(accountInfo.amount) / Math.pow(10, 9);
      
      console.log(`💰 G69 Balance for ${walletAddress.toString()}: ${balance} tokens`);
      return balance;
    } catch (error) {
      console.log('No token account found, balance is 0');
      return 0;
    }
  }
}

async function main() {
  const deployer = new SolanaTokenDeployer();
  
  const command = process.argv[2];
  
  switch (command) {
    case 'create':
      await deployer.checkBalance();
      if ((await deployer.checkBalance()) < 0.5 * LAMPORTS_PER_SOL) {
        await deployer.requestAirdrop(2);
      }
      await deployer.createG69Token();
      break;
      
    case 'mint':
      const mintAddress = new PublicKey(process.argv[3]);
      const destination = new PublicKey(process.argv[4]);
      const amount = parseInt(process.argv[5]);
      await deployer.mintTokens(mintAddress, destination, amount);
      break;
      
    case 'burn':
      const burnMintAddress = new PublicKey(process.argv[3]);
      const owner = new PublicKey(process.argv[4]);
      const burnAmount = parseInt(process.argv[5]);
      await deployer.burnTokens(burnMintAddress, owner, burnAmount);
      break;
      
    case 'info':
      const infoMintAddress = new PublicKey(process.argv[3]);
      await deployer.getTokenInfo(infoMintAddress);
      break;
      
    case 'balance':
      const balanceMintAddress = new PublicKey(process.argv[3]);
      const wallet = new PublicKey(process.argv[4]);
      await deployer.getBalance(balanceMintAddress, wallet);
      break;
      
    case 'airdrop':
      await deployer.requestAirdrop(2);
      break;
      
    default:
      console.log(`
Genesis6:9 SPL Token Deployer

Commands:
  create                                    - Create new G69 SPL token
  mint <mint> <destination> <amount>        - Mint tokens to wallet
  burn <mint> <owner> <amount>              - Burn tokens from wallet
  info <mint>                               - Get token information
  balance <mint> <wallet>                   - Check wallet balance
  airdrop                                   - Request devnet SOL airdrop
      `);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
