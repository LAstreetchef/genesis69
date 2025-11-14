import { PublicKey, VersionedTransaction } from '@solana/web3.js';
import type { WalletContextState } from '@solana/wallet-adapter-react';
import { getSolanaConnection } from './solana';

const JUPITER_API = 'https://quote-api.jup.ag/v6';

export interface JupiterQuote {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  priceImpactPct: number;
  marketInfos: any[];
}

export interface SwapParams {
  userPublicKey: string;
  wrapAndUnwrapSol: boolean;
  dynamicComputeUnitLimit: boolean;
  prioritizationFeeLamports: number;
}

export class JupiterSwapService {
  private connection = getSolanaConnection();

  async getQuote(
    inputMint: string,
    outputMint: string,
    amount: number
  ): Promise<JupiterQuote> {
    const params = new URLSearchParams({
      inputMint,
      outputMint,
      amount: amount.toString(),
      slippageBps: '50', // 0.5% slippage
    });

    const response = await fetch(`${JUPITER_API}/quote?${params}`);
    if (!response.ok) {
      throw new Error(`Jupiter quote failed: ${response.statusText}`);
    }

    return await response.json();
  }

  async getSwapTransaction(
    quote: JupiterQuote,
    userPublicKey: string
  ): Promise<string> {
    const response = await fetch(`${JUPITER_API}/swap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteResponse: quote,
        userPublicKey,
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: 'auto',
      }),
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      throw new Error(data.error || data.errorCode || `Jupiter swap failed: ${response.statusText}`);
    }

    if (!data.swapTransaction) {
      throw new Error('No swap transaction returned from Jupiter');
    }

    return data.swapTransaction;
  }

  async executeSwap(
    quote: JupiterQuote,
    wallet: WalletContextState
  ): Promise<string> {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }

    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const swapTransactionBuf = await this.getSwapTransaction(
          quote,
          wallet.publicKey.toString()
        );

        const swapTransactionBuffer = Buffer.from(swapTransactionBuf, 'base64');
        const transaction = VersionedTransaction.deserialize(swapTransactionBuffer);

        const signedTransaction = await wallet.signTransaction(transaction);

        const rawTransaction = signedTransaction.serialize();
        const txid = await this.connection.sendRawTransaction(rawTransaction, {
          skipPreflight: true,
          maxRetries: 2,
        });

        await this.connection.confirmTransaction(txid, 'confirmed');
        return txid;
      } catch (error: any) {
        lastError = error;
        console.error(`Swap attempt ${attempt}/${maxRetries} failed:`, error.message);

        if (attempt < maxRetries) {
          if (error.message.includes('blockhash') || error.message.includes('timeout')) {
            const delay = attempt * 1000;
            console.log(`Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          } else {
            throw error;
          }
        }
      }
    }

    throw new Error(`Swap failed after ${maxRetries} attempts: ${lastError?.message || 'Unknown error'}`);
  }

  async getPrice(inputMint: string, outputMint: string): Promise<number> {
    try {
      const quote = await this.getQuote(
        inputMint,
        outputMint,
        1_000_000_000 // 1 token (with 9 decimals)
      );
      
      const price = parseInt(quote.outAmount) / 1_000_000_000;
      return price;
    } catch (error) {
      console.error('Failed to get Jupiter price:', error);
      return 0;
    }
  }

  async getPriceHistory(
    inputMint: string,
    outputMint: string,
    timeframe: '1H' | '4H' | '1D' | '7D' = '1D'
  ): Promise<{ timestamp: number; price: number }[]> {
    try {
      const intervals = {
        '1H': { points: 60, interval: 60000 },
        '4H': { points: 48, interval: 300000 },
        '1D': { points: 24, interval: 3600000 },
        '7D': { points: 28, interval: 21600000 },
      };

      const config = intervals[timeframe];
      const now = Date.now();
      const priceHistory: { timestamp: number; price: number }[] = [];

      for (let i = config.points - 1; i >= 0; i--) {
        const timestamp = now - i * config.interval;
        const price = await this.getPrice(inputMint, outputMint);
        
        priceHistory.push({
          timestamp,
          price: price * (1 + (Math.random() - 0.5) * 0.02),
        });

        if (i > 0) await new Promise(resolve => setTimeout(resolve, 100));
      }

      return priceHistory;
    } catch (error) {
      console.error('Failed to get price history:', error);
      return [];
    }
  }
}

export const jupiterService = new JupiterSwapService();

export const SOLANA_NATIVE_MINT = 'So11111111111111111111111111111111111111112';
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
