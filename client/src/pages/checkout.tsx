import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LAMPORTS_PER_SOL, SystemProgram, Transaction, PublicKey } from '@solana/web3.js';
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { createSolanaService, getG69MintPDA } from "@/lib/solana";
import NavigationHeader from "@/components/navigation-header";
import { CreditCard, Wallet } from 'lucide-react';

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

type PaymentMethod = 'stripe' | 'sol';

const CheckoutForm = ({ tokenAmount, tokenPrice, baseAmount, platformFee, totalAmount }: { 
  tokenAmount: number; 
  tokenPrice: number;
  baseAmount: number;
  platformFee: number;
  totalAmount: number;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const wallet = useWallet();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    if (!stripe || !elements) {
      setIsProcessing(false);
      return;
    }

    // In simulation mode, wallet connection is optional (we generate fake txs)
    // Wallet is only needed for displaying address
    const useSimulationWallet = !wallet.connected || !wallet.publicKey;

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin,
      },
      redirect: 'if_required',
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
      return;
    }
    
    if (paymentIntent && paymentIntent.status === 'succeeded') {
      try {
        console.log('Payment succeeded, confirming purchase with backend...');
        
        // Get wallet address if connected
        const walletAddress = !useSimulationWallet && wallet.publicKey 
          ? wallet.publicKey.toString() 
          : 'NOT_CONNECTED';
        
        console.log('Wallet address:', walletAddress);
        
        // Server will handle real SPL token minting if wallet is connected
        // Backend has the mint authority and will mint tokens to this wallet
        const result = await apiRequest('POST', '/api/confirm-token-purchase', {
          paymentIntentId: paymentIntent.id,
          blockchainTxId: '', // Server generates real tx ID
          walletAddress,
        });
        console.log('Token purchase confirmed:', result);
        
        toast({
          title: "Payment & Minting Successful",
          description: `You have successfully purchased ${tokenAmount} G69 tokens! They are now in your wallet.`,
        });
        
        // Invalidate tokens query to refresh balance on dashboard
        queryClient.invalidateQueries({ queryKey: ["/api/tokens/user"] });
        
        // Redirect to home after successful purchase
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      } catch (error: any) {
        console.error('Token minting/confirmation failed:', error);
        toast({
          title: "Error",
          description: error.message || "Payment succeeded but blockchain minting failed. Please contact support.",
          variant: "destructive",
        });
      }
    }
    
    setIsProcessing(false);
  };

  const effectivePricePerToken = totalAmount / tokenAmount;
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PurchaseSummary 
        tokenAmount={tokenAmount}
        tokenPrice={tokenPrice}
        baseAmount={baseAmount}
        platformFee={platformFee}
        totalAmount={totalAmount}
      />
      
      <PaymentElement />
      
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        className="w-full bg-facebook-blue hover:bg-facebook-light-blue"
        data-testid="button-submit-payment"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
            Processing...
          </>
        ) : (
          `Pay $${totalAmount.toFixed(2)} with Card`
        )}
      </Button>
    </form>
  );
};

const SOLPaymentForm = ({ tokenAmount, tokenPrice, baseAmount, platformFee, totalAmount }: {
  tokenAmount: number;
  tokenPrice: number;
  baseAmount: number;
  platformFee: number;
  totalAmount: number;
}) => {
  const wallet = useWallet();
  const { connection } = useConnection();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [solPaymentInfo, setSolPaymentInfo] = useState<any>(null);

  useEffect(() => {
    apiRequest("POST", "/api/create-sol-payment", { tokenAmount })
      .then((res) => res.json())
      .then((data) => {
        setSolPaymentInfo(data);
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: "Failed to initialize SOL payment. Please try again.",
          variant: "destructive",
        });
      });
  }, [tokenAmount, toast]);

  const handleSolPayment = async () => {
    if (!wallet.connected || !wallet.publicKey || !wallet.signTransaction) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your Solana wallet to pay with SOL.",
        variant: "destructive",
      });
      return;
    }

    if (!solPaymentInfo) {
      toast({
        title: "Payment Info Not Loaded",
        description: "Please wait for payment information to load.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: wallet.publicKey,
          toPubkey: new PublicKey(solPaymentInfo.platformWallet),
          lamports: Math.floor(parseFloat(solPaymentInfo.solAmount) * LAMPORTS_PER_SOL),
        })
      );

      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = wallet.publicKey;

      const signed = await wallet.signTransaction(transaction);
      const signature = await connection.sendRawTransaction(signed.serialize());
      
      await connection.confirmTransaction(signature, 'confirmed');
      
      console.log('[SOL Payment] Transaction confirmed:', signature);
      
      const result = await apiRequest('POST', '/api/confirm-sol-payment', {
        signature,
        walletAddress: wallet.publicKey.toString(),
        tokenAmount,
      });
      
      console.log('[SOL Payment] Purchase confirmed:', result);
      
      toast({
        title: "Payment Successful",
        description: `You have successfully purchased ${tokenAmount} G69 tokens!`,
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/user"] });
      
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } catch (error: any) {
      console.error('[SOL Payment] Error:', error);
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to process SOL payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!solPaymentInfo) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin w-8 h-8 border-4 border-facebook-blue border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PurchaseSummary 
        tokenAmount={tokenAmount}
        tokenPrice={tokenPrice}
        baseAmount={baseAmount}
        platformFee={platformFee}
        totalAmount={totalAmount}
      />

      <div className="bg-purple-50 border-l-4 border-purple-500 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2 flex items-center">
          <Wallet className="w-5 h-5 text-purple-600 mr-2" />
          SOL Payment Details
        </h3>
        <div className="space-y-2 text-sm text-gray-700">
          <div className="flex justify-between">
            <span>Total (USD):</span>
            <span className="font-semibold">${solPaymentInfo.totalAmountUSD}</span>
          </div>
          <div className="flex justify-between">
            <span>SOL Price:</span>
            <span>${solPaymentInfo.solPriceUSD}/SOL</span>
          </div>
          <div className="flex justify-between text-purple-900 font-semibold pt-2 border-t">
            <span>Amount to Send:</span>
            <span>{solPaymentInfo.solAmount} SOL</span>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            💰 Pay with SOL and save on fees! Stripe charges 2.9% + $0.30, SOL has near-zero fees.
          </p>
        </div>
      </div>

      {!wallet.connected ? (
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
            Please connect your Solana wallet to proceed with SOL payment.
          </div>
          <div className="flex justify-center">
            <WalletMultiButton />
          </div>
        </div>
      ) : (
        <Button 
          onClick={handleSolPayment}
          disabled={isProcessing}
          className="w-full bg-purple-600 hover:bg-purple-700"
          data-testid="button-submit-sol-payment"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              Processing Transaction...
            </>
          ) : (
            `Pay ${solPaymentInfo?.solAmount || '...'} SOL`
          )}
        </Button>
      )}
    </div>
  );
};

const PurchaseSummary = ({ tokenAmount, tokenPrice, baseAmount, platformFee, totalAmount }: {
  tokenAmount: number;
  tokenPrice: number;
  baseAmount: number;
  platformFee: number;
  totalAmount: number;
}) => {
  const effectivePricePerToken = totalAmount / tokenAmount;
  
  return (
    <>
      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2 flex items-center">
          <i className="fas fa-calculator text-blue-600 mr-2"></i>
          Effective Price Breakdown
        </h3>
        <div className="space-y-1 text-sm text-gray-700">
          <p>
            <strong>Base Token Price:</strong> ${tokenPrice.toFixed(6)}/token
          </p>
          <p>
            <strong>Platform Fee:</strong> 4.2% (${platformFee.toFixed(2)})
          </p>
          <p className="text-blue-900 font-semibold pt-1">
            <strong>Effective Price with Fee:</strong> ${effectivePricePerToken.toFixed(6)}/token
          </p>
          <p className="text-xs text-gray-600 mt-2">
            💡 Example: $100 purchase ≈ {Math.floor(100 / tokenPrice).toLocaleString()} tokens at base price, 
            effective cost ${(104.20 / Math.floor(100 / tokenPrice)).toFixed(6)}/token with 4.2% fee included
          </p>
        </div>
      </div>
      
      <div className="bg-facebook-gray rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2">Purchase Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>G69 Tokens:</span>
            <span>{tokenAmount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Price per token:</span>
            <span>${tokenPrice.toFixed(6)}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Base Amount:</span>
            <span>${baseAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Platform Fee (4.2%):</span>
            <span>${platformFee.toFixed(2)}</span>
          </div>
          <div className="border-t pt-2 flex justify-between font-bold text-gray-900">
            <span>Total:</span>
            <span>${totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default function Checkout() {
  const { isAuthenticated, isLoading } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('stripe');
  const [clientSecret, setClientSecret] = useState("");
  const [tokenAmount, setTokenAmount] = useState(1000);
  const [tokenPrice, setTokenPrice] = useState(0);
  const [baseAmount, setBaseAmount] = useState(0);
  const [platformFee, setPlatformFee] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const { toast } = useToast();
  
  // Parse token amount from URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const amountParam = urlParams.get('amount');
    if (amountParam) {
      const amount = parseInt(amountParam);
      if (amount > 0 && amount <= 100000) {
        setTokenAmount(amount);
      } else {
        toast({
          title: "Invalid Amount",
          description: "Token amount must be between 1 and 100,000.",
          variant: "destructive",
        });
      }
    }
  }, [toast]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You must be logged in to purchase tokens.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/auth";
      }, 2000);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  useEffect(() => {
    if (isAuthenticated && tokenAmount > 0) {
      // Fetch current token price
      fetch('/api/tokens/price')
        .then(res => res.json())
        .then(data => setTokenPrice(data.price));

      // Only create payment intent for Stripe
      if (paymentMethod === 'stripe') {
        apiRequest("POST", "/api/create-payment-intent", { tokenAmount })
          .then((res) => res.json())
          .then((data) => {
            setClientSecret(data.clientSecret);
            setBaseAmount(parseFloat(data.baseAmount));
            setPlatformFee(parseFloat(data.platformFee));
            setTotalAmount(parseFloat(data.totalAmount));
          })
          .catch((error) => {
            toast({
              title: "Error",
              description: "Failed to initialize payment. Please try again.",
              variant: "destructive",
            });
          });
      } else {
        // For SOL payment, just calculate amounts
        const currentPrice = tokenPrice || 0.00249;
        const base = tokenAmount * currentPrice;
        const fee = base * 0.042;
        setBaseAmount(base);
        setPlatformFee(fee);
        setTotalAmount(base + fee);
      }
    }
  }, [isAuthenticated, tokenAmount, paymentMethod, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-facebook-gray">
        <NavigationHeader />
        <div className="h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-facebook-blue border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Loading state: wait for Stripe client secret for card payments, or just token price for SOL
  const isLoadingPaymentInfo = paymentMethod === 'stripe' ? (!clientSecret || !tokenPrice) : !tokenPrice;
  
  if (isLoadingPaymentInfo) {
    return (
      <div className="min-h-screen bg-facebook-gray">
        <NavigationHeader />
        <div className="h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-facebook-blue border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <i className="fas fa-shopping-cart text-facebook-blue mr-3"></i>
              Purchase G69 Tokens
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Payment Method Selection */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Select Payment Method</h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setPaymentMethod('stripe')}
                  className={`flex items-center justify-center gap-2 p-4 border-2 rounded-lg transition-all ${
                    paymentMethod === 'stripe'
                      ? 'border-facebook-blue bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  data-testid="button-payment-method-stripe"
                >
                  <CreditCard className="w-5 h-5" />
                  <div>
                    <div className="font-medium">Credit Card</div>
                    <div className="text-xs text-gray-500">Stripe (2.9% + $0.30)</div>
                  </div>
                </button>
                <button
                  onClick={() => setPaymentMethod('sol')}
                  className={`flex items-center justify-center gap-2 p-4 border-2 rounded-lg transition-all ${
                    paymentMethod === 'sol'
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  data-testid="button-payment-method-sol"
                >
                  <Wallet className="w-5 h-5" />
                  <div>
                    <div className="font-medium">Solana (SOL)</div>
                    <div className="text-xs text-gray-500">Near-zero fees</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Payment Form */}
            {paymentMethod === 'stripe' && clientSecret ? (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm 
                  tokenAmount={tokenAmount} 
                  tokenPrice={tokenPrice}
                  baseAmount={baseAmount}
                  platformFee={platformFee}
                  totalAmount={totalAmount}
                />
              </Elements>
            ) : paymentMethod === 'sol' ? (
              <SOLPaymentForm 
                tokenAmount={tokenAmount} 
                tokenPrice={tokenPrice}
                baseAmount={baseAmount}
                platformFee={platformFee}
                totalAmount={totalAmount}
              />
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
