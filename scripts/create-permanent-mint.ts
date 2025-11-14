import {
  Connection,
  Keypair,
  PublicKey,
  clusterApiUrl,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction
} from '@solana/web3.js';
import {
  createInitializeMintInstruction,
  TOKEN_PROGRAM_ID,
  MINT_SIZE,
  getMinimumBalanceForRentExemptMint,
  createMint
} from '@solana/spl-token';
import fs from 'fs';
import path from 'path';

const NETWORK = 'testnet';
const RPC_ENDPOINT = 'https://api.testnet.solana.com';
const DECIMALS = 9;

async function createPermanentMint() {
  console.log('🚀 Creating permanent G69 SPL Token mint on Solana testnet...\n');

  if (!process.env.SOLANA_MINT_KEYPAIR) {
    console.error('❌ Error: SOLANA_MINT_KEYPAIR environment variable not set');
    console.error('Please set your mint authority keypair in the Replit Secrets');
    process.exit(1);
  }

  const connection = new Connection(RPC_ENDPOINT, 'confirmed');
  
  const keypairString = process.env.SOLANA_MINT_KEYPAIR.trim();
  let keypairData: number[];
  
  if (keypairString.startsWith('[')) {
    keypairData = JSON.parse(keypairString);
  } else {
    const keypairBuffer = Buffer.from(keypairString, 'base64');
    keypairData = JSON.parse(keypairBuffer.toString('utf-8'));
  }
  
  const mintAuthority = Keypair.fromSecretKey(new Uint8Array(keypairData));
  
  console.log('🔑 Mint Authority:', mintAuthority.publicKey.toString());
  
  const balance = await connection.getBalance(mintAuthority.publicKey);
  console.log('💰 Authority Balance:', (balance / 1e9).toFixed(4), 'SOL');
  
  if (balance < 0.01 * 1e9) {
    console.error('❌ Error: Insufficient SOL balance. Need at least 0.01 SOL');
    console.error('Get testnet SOL from: https://faucet.solana.com/');
    process.exit(1);
  }
  
  console.log('\n📝 Creating SPL Token Mint...');
  console.log('   - Decimals: 9');
  console.log('   - Mint Authority:', mintAuthority.publicKey.toString());
  console.log('   - Freeze Authority: None (tokens freely transferable)');
  
  try {
    const mintAddress = await createMint(
      connection,
      mintAuthority,
      mintAuthority.publicKey,
      null,
      DECIMALS
    );
    
    console.log('\n✅ SUCCESS! G69 Token Mint Created!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📍 Mint Address:', mintAddress.toString());
    console.log('🔗 View on Solana Explorer:');
    console.log('   https://explorer.solana.com/address/' + mintAddress.toString() + '?cluster=testnet');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const tokenConfig = {
      network: NETWORK,
      mintAddress: mintAddress.toString(),
      decimals: DECIMALS,
      mintAuthority: mintAuthority.publicKey.toString(),
      createdAt: new Date().toISOString()
    };
    
    const configPath = path.join(process.cwd(), '.g69-token-config.json');
    fs.writeFileSync(configPath, JSON.stringify(tokenConfig, null, 2));
    
    console.log('\n💾 Configuration saved to .g69-token-config.json');
    console.log('\n🎉 Setup Complete! Your G69 token is now live on Solana testnet.');
    console.log('   Restart your application to start minting real tokens!');
    
  } catch (error: any) {
    console.error('\n❌ Error creating mint:', error.message);
    if (error.logs) {
      console.error('Transaction logs:', error.logs);
    }
    process.exit(1);
  }
}

createPermanentMint().catch(console.error);
