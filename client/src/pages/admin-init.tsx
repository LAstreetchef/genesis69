import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { createSolanaService } from '@/lib/solana';

export default function AdminInit() {
  const wallet = useWallet();
  const [isInitializing, setIsInitializing] = useState(false);
  const [txId, setTxId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleInitialize = async () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      setError('Please connect your wallet first');
      return;
    }

    setIsInitializing(true);
    setError(null);
    setTxId(null);

    try {
      const solanaService = createSolanaService(wallet);
      const transactionId = await solanaService.initializeProgram();
      setTxId(transactionId);
      console.log('Program initialized! TX:', transactionId);
    } catch (err: any) {
      console.error('Initialization failed:', err);
      console.error('Error details:', {
        message: err?.message,
        stack: err?.stack,
        logs: err?.logs,
        toString: err?.toString?.()
      });
      const errorMsg = err?.message || err?.toString?.() || 'Failed to initialize program';
      setError(errorMsg);
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Genesis69 Program Initialization</CardTitle>
            <CardDescription>
              One-time setup required before the platform can mint tokens on-chain
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!wallet.connected ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please connect your Phantom wallet (on testnet) to continue
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <div className="space-y-2">
                  <h3 className="font-medium">Connected Wallet:</h3>
                  <p className="text-sm text-muted-foreground font-mono">
                    {wallet.publicKey?.toString()}
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium">What this does:</h3>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Creates the global state account on-chain</li>
                    <li>Sets up the base price and platform parameters</li>
                    <li>Enables token minting for purchases</li>
                    <li>Cost: ~0.002-0.003 SOL (rent-exempt minimum)</li>
                  </ul>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {txId && (
                  <Alert className="border-green-500 bg-green-50 dark:bg-green-900/20">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800 dark:text-green-200">
                      <div className="space-y-2">
                        <p className="font-medium">Program initialized successfully!</p>
                        <p className="text-sm">Transaction ID:</p>
                        <a
                          href={`https://explorer.solana.com/tx/${txId}?cluster=testnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-mono text-blue-600 hover:underline break-all"
                          data-testid="link-explorer"
                        >
                          {txId}
                        </a>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  onClick={handleInitialize}
                  disabled={isInitializing || !!txId}
                  className="w-full"
                  size="lg"
                  data-testid="button-initialize"
                >
                  {isInitializing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Initializing...
                    </>
                  ) : txId ? (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Already Initialized
                    </>
                  ) : (
                    'Initialize Genesis69 Program'
                  )}
                </Button>

                {txId && (
                  <p className="text-sm text-center text-muted-foreground">
                    You can now use the checkout page to purchase tokens!
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
