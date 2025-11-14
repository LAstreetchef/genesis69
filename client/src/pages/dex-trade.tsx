import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { jupiterService, SOLANA_NATIVE_MINT } from '@/lib/jupiter';
import { ArrowDownUp, TrendingUp, Wallet } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DEXTrade() {
  const wallet = useWallet();
  const { toast } = useToast();
  const [inputAmount, setInputAmount] = useState('');
  const [outputAmount, setOutputAmount] = useState('');
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapDirection, setSwapDirection] = useState<'buy' | 'sell'>('buy');

  const g69MintAddress = import.meta.env.VITE_G69_MINT_ADDRESS || 'DSEbn3apiL9DPAYfX3SD2pJeM9riaV2VE3XXweGmi217';

  const { data: g69Price, isLoading: priceLoading } = useQuery({
    queryKey: ['/api/jupiter/price', g69MintAddress],
    queryFn: async () => {
      return await jupiterService.getPrice(g69MintAddress, SOLANA_NATIVE_MINT);
    },
    refetchInterval: 30000,
  });

  const { data: priceHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['/api/jupiter/price-history', g69MintAddress],
    queryFn: async () => {
      const history = await jupiterService.getPriceHistory(g69MintAddress, SOLANA_NATIVE_MINT, '1D');
      return history.map(item => ({
        time: new Date(item.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        price: item.price,
        timestamp: item.timestamp,
      }));
    },
    refetchInterval: 60000,
  });

  const handleGetQuote = async () => {
    if (!inputAmount || parseFloat(inputAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }

    try {
      const amount = Math.floor(parseFloat(inputAmount) * 1_000_000_000);
      const inputMint = swapDirection === 'buy' ? SOLANA_NATIVE_MINT : g69MintAddress;
      const outputMint = swapDirection === 'buy' ? g69MintAddress : SOLANA_NATIVE_MINT;

      const quote = await jupiterService.getQuote(inputMint, outputMint, amount);
      const output = parseInt(quote.outAmount) / 1_000_000_000;
      
      setOutputAmount(output.toFixed(6));
      
      toast({
        title: "Quote Retrieved",
        description: `You will receive approximately ${output.toFixed(6)} ${swapDirection === 'buy' ? 'G69' : 'SOL'}`,
      });
    } catch (error: any) {
      toast({
        title: "Quote Failed",
        description: error.message || "Failed to get quote from Jupiter",
        variant: "destructive",
      });
    }
  };

  const handleSwap = async () => {
    if (!wallet.connected || !wallet.publicKey) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to trade",
        variant: "destructive",
      });
      return;
    }

    if (!inputAmount || !outputAmount) {
      toast({
        title: "Get Quote First",
        description: "Click 'Get Quote' to see the swap rate",
        variant: "destructive",
      });
      return;
    }

    setIsSwapping(true);
    
    try {
      const amount = Math.floor(parseFloat(inputAmount) * 1_000_000_000);
      const inputMint = swapDirection === 'buy' ? SOLANA_NATIVE_MINT : g69MintAddress;
      const outputMint = swapDirection === 'buy' ? g69MintAddress : SOLANA_NATIVE_MINT;

      const quote = await jupiterService.getQuote(inputMint, outputMint, amount);
      const txid = await jupiterService.executeSwap(quote, wallet);

      toast({
        title: "Swap Successful!",
        description: `Transaction: ${txid.substring(0, 8)}...${txid.substring(txid.length - 8)}`,
      });

      setInputAmount('');
      setOutputAmount('');
    } catch (error: any) {
      console.error('Swap error:', error);
      toast({
        title: "Swap Failed",
        description: error.message || "Failed to execute swap",
        variant: "destructive",
      });
    } finally {
      setIsSwapping(false);
    }
  };

  const toggleDirection = () => {
    setSwapDirection(swapDirection === 'buy' ? 'sell' : 'buy');
    setInputAmount('');
    setOutputAmount('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-primary" />
              DEX Trading
            </h1>
            <WalletMultiButton />
          </div>
          <p className="text-muted-foreground">
            Trade G69 tokens on Solana DEX via Jupiter Aggregator
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Swap Tokens</CardTitle>
              <CardDescription>
                {swapDirection === 'buy' ? 'Buy G69 with SOL' : 'Sell G69 for SOL'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{swapDirection === 'buy' ? 'You Pay (SOL)' : 'You Pay (G69)'}</Label>
                <Input
                  type="number"
                  step="0.000001"
                  placeholder="0.0"
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  data-testid="input-swap-amount"
                />
              </div>

              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleDirection}
                  data-testid="button-swap-direction"
                >
                  <ArrowDownUp className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <Label>{swapDirection === 'buy' ? 'You Receive (G69)' : 'You Receive (SOL)'}</Label>
                <Input
                  type="text"
                  placeholder="0.0"
                  value={outputAmount}
                  readOnly
                  className="bg-muted"
                  data-testid="output-swap-amount"
                />
              </div>

              <div className="space-y-2">
                <Button
                  onClick={handleGetQuote}
                  className="w-full"
                  variant="outline"
                  data-testid="button-get-quote"
                >
                  Get Quote
                </Button>
                <Button
                  onClick={handleSwap}
                  className="w-full"
                  disabled={!wallet.connected || isSwapping || !outputAmount}
                  data-testid="button-execute-swap"
                >
                  {isSwapping ? 'Swapping...' : wallet.connected ? 'Execute Swap' : 'Connect Wallet'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Market Info</CardTitle>
              <CardDescription>Current G69 token price</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">G69/SOL Price</div>
                <div className="text-2xl font-bold" data-testid="text-g69-price">
                  {priceLoading ? 'Loading...' : g69Price ? `${g69Price.toFixed(8)} SOL` : 'No data'}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Network:</span>
                  <span className="font-medium">Solana Devnet</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">DEX:</span>
                  <span className="font-medium">Jupiter Aggregator</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">G69 Mint:</span>
                  <span className="font-mono text-xs">{g69MintAddress.slice(0, 8)}...</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Wallet className="h-4 w-4" />
                  How to Trade
                </h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Connect your Solana wallet</li>
                  <li>Enter amount to swap</li>
                  <li>Click "Get Quote" to see rate</li>
                  <li>Click "Execute Swap" to trade</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Price Chart (24H)</CardTitle>
            <CardDescription>G69/SOL price movement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64" data-testid="chart-price-history">
              {historyLoading ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">Loading price data...</p>
                </div>
              ) : priceHistory && priceHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={priceHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 12 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      domain={['dataMin - 0.00000001', 'dataMax + 0.00000001']}
                      tickFormatter={(value) => value.toFixed(8)}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`${value.toFixed(8)} SOL`, 'Price']}
                      labelFormatter={(label) => `Time: ${label}`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">No price data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
