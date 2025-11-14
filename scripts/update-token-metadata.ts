import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { updateV1, mplTokenMetadata, fetchMetadataFromSeeds } from '@metaplex-foundation/mpl-token-metadata';
import { 
  createSignerFromKeypair,
  publicKey
} from '@metaplex-foundation/umi';
import fs from 'fs';
import path from 'path';

const RPC_ENDPOINT = 'https://api.testnet.solana.com';

async function updateTokenMetadata() {
  console.log('🔄 Updating G69 Token Metadata...\n');

  // Get metadata URI from command line or environment variable
  const metadataUri = process.argv[2] || process.env.G69_METADATA_URI;
  
  if (!metadataUri) {
    console.error('❌ Error: Metadata URI not provided');
    console.error('\nUsage: tsx scripts/update-token-metadata.ts <METADATA_URI>');
    console.error('Example: tsx scripts/update-token-metadata.ts https://gist.githubusercontent.com/...');
    console.error('\nOr set G69_METADATA_URI environment variable');
    process.exit(1);
  }

  if (!process.env.SOLANA_MINT_KEYPAIR) {
    console.error('❌ Error: SOLANA_MINT_KEYPAIR environment variable not set');
    process.exit(1);
  }

  const tokenConfigPath = path.join(process.cwd(), '.g69-token-config.json');
  if (!fs.existsSync(tokenConfigPath)) {
    console.error('❌ Error: .g69-token-config.json not found');
    console.error('Run: tsx scripts/create-permanent-mint.ts first');
    process.exit(1);
  }

  const tokenConfig = JSON.parse(fs.readFileSync(tokenConfigPath, 'utf-8'));
  const mintAddress = tokenConfig.mintAddress;

  console.log('📍 G69 Mint Address:', mintAddress);
  console.log('📄 New Metadata URI:', metadataUri);

  const umi = createUmi(RPC_ENDPOINT).use(mplTokenMetadata());

  const keypairString = process.env.SOLANA_MINT_KEYPAIR.trim();
  let keypairData: number[];
  
  if (keypairString.startsWith('[')) {
    keypairData = JSON.parse(keypairString);
  } else {
    const keypairBuffer = Buffer.from(keypairString, 'base64');
    keypairData = JSON.parse(keypairBuffer.toString('utf-8'));
  }

  const mintAuthority = umi.eddsa.createKeypairFromSecretKey(new Uint8Array(keypairData));
  const mintAuthoritySigner = createSignerFromKeypair(umi, mintAuthority);
  
  umi.use({
    install(umi) {
      umi.identity = mintAuthoritySigner;
      umi.payer = mintAuthoritySigner;
    }
  });

  console.log('🔑 Update Authority:', mintAuthority.publicKey);
  console.log('💰 Checking SOL balance...');

  const balance = await umi.rpc.getBalance(mintAuthority.publicKey);
  const solBalance = Number(balance.basisPoints) / 1e9;
  console.log('   Balance:', solBalance.toFixed(4), 'SOL');

  if (solBalance < 0.01) {
    console.error('❌ Error: Insufficient SOL balance. Need at least 0.01 SOL');
    process.exit(1);
  }

  console.log('\n📝 Updating on-chain metadata...');
  console.log('   Name: Genesis69');
  console.log('   Symbol: G69');
  console.log('   New URI:', metadataUri);

  try {
    const mint = publicKey(mintAddress);

    // Fetch existing metadata to verify it exists
    const metadata = await fetchMetadataFromSeeds(umi, { mint });
    console.log('✓ Found existing metadata account');

    // Update the metadata
    const updateIx = updateV1(umi, {
      mint,
      authority: mintAuthoritySigner,
      data: {
        name: 'Genesis69',
        symbol: 'G69',
        uri: metadataUri,
        sellerFeeBasisPoints: 0,
        creators: null,
        collection: null,
        uses: null
      }
    });

    const result = await updateIx.sendAndConfirm(umi);
    const signature = Buffer.from(result.signature).toString('base64');

    console.log('\n✅ SUCCESS! Token Metadata Updated!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📜 Transaction Signature:', signature);
    console.log('🔗 View on Solana Explorer:');
    console.log('   https://explorer.solana.com/tx/' + signature + '?cluster=testnet');
    console.log('📍 Updated Metadata URI:', metadataUri);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🎉 Update Complete! Your G69 tokens will now display with the new logo.');
    console.log('   🔄 Refresh Phantom wallet (may take 5-10 minutes for cache to clear)');
    console.log('   👀 Look for "Genesis69 (G69)" with the blue RWA logo');

  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    
    if (error.message?.includes('Account Not Found')) {
      console.log('\n💡 Metadata account does not exist yet!');
      console.log('   Run: tsx scripts/add-token-metadata.ts <METADATA_URI>');
    } else if (error.logs) {
      console.error('\nProgram Logs:');
      error.logs.forEach((log: string) => console.error('|', log));
    }
    
    process.exit(1);
  }
}

updateTokenMetadata().catch(console.error);
