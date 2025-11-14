import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { createMetadataAccountV3, mplTokenMetadata } from '@metaplex-foundation/mpl-token-metadata';
import { 
  createSignerFromKeypair,
  percentAmount,
  publicKey
} from '@metaplex-foundation/umi';
import fs from 'fs';
import path from 'path';

const RPC_ENDPOINT = 'https://api.testnet.solana.com';

async function addTokenMetadata() {
  console.log('🎨 Adding metadata to G69 SPL Token...\n');

  // Get metadata URI from command line or environment variable
  const metadataUri = process.argv[2] || process.env.G69_METADATA_URI;
  
  if (!metadataUri) {
    console.error('❌ Error: Metadata URI not provided');
    console.error('\nUsage: tsx scripts/add-token-metadata.ts <METADATA_URI>');
    console.error('Example: tsx scripts/add-token-metadata.ts https://gist.githubusercontent.com/...');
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
  console.log('📄 Metadata URI:', metadataUri);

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

  console.log('🔑 Mint Authority:', mintAuthority.publicKey);
  console.log('💰 Checking SOL balance...');

  const balance = await umi.rpc.getBalance(mintAuthority.publicKey);
  const solBalance = Number(balance.basisPoints) / 1e9;
  console.log('   Balance:', solBalance.toFixed(4), 'SOL');

  if (solBalance < 0.01) {
    console.error('❌ Error: Insufficient SOL balance. Need at least 0.01 SOL');
    process.exit(1);
  }

  console.log('\n📝 Creating on-chain metadata account...');
  console.log('   Name: Genesis69');
  console.log('   Symbol: G69');
  console.log('   URI:', metadataUri);

  try {
    const mint = publicKey(mintAddress);

    const createMetadataIx = createMetadataAccountV3(umi, {
      mint,
      mintAuthority: mintAuthoritySigner,
      payer: mintAuthoritySigner,
      updateAuthority: mintAuthority.publicKey,
      data: {
        name: 'Genesis69',
        symbol: 'G69',
        uri: metadataUri,
        sellerFeeBasisPoints: percentAmount(0),
        creators: null,
        collection: null,
        uses: null
      },
      isMutable: true,
      collectionDetails: null
    });

    const result = await createMetadataIx.sendAndConfirm(umi);
    const signature = Buffer.from(result.signature).toString('base64');

    console.log('\n✅ SUCCESS! Token Metadata Created!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📜 Transaction Signature:', signature);
    console.log('🔗 View on Solana Explorer:');
    console.log('   https://explorer.solana.com/tx/' + signature + '?cluster=testnet');
    console.log('📍 Metadata URI:', metadataUri);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🎉 Setup Complete! Your G69 tokens will now display in wallets.');
    console.log('   🔄 Refresh Phantom wallet (may take 5-10 minutes for indexing)');
    console.log('   👀 Look for "Genesis69 (G69)" instead of "Unknown Token"');

  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    
    if (error.message?.includes('already in use') || error.message?.includes('0x0')) {
      console.log('\n💡 Metadata account already exists for this mint!');
      console.log('   Your tokens should already display correctly in wallets.');
      console.log('   If not, wait 10-30 minutes for Phantom to index the metadata.');
    } else if (error.logs) {
      console.error('\nTransaction logs:', error.logs);
    }
    
    process.exit(1);
  }
}

addTokenMetadata().catch(console.error);
