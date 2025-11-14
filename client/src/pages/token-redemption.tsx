import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useWallet } from "@solana/wallet-adapter-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import NavigationHeader from "@/components/navigation-header";
import { createSolanaService, getG69MintPDA } from "@/lib/solana";
import { Link, useLocation } from "wouter";
import { ExternalLink, Truck, MapPin } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || "");

interface RedemptionLocation {
  id: string;
  name: string;
  type: "well" | "partner";
  distance: string;
  hours: string;
}

interface Redemption {
  id: string;
  userId: string;
  wellId: string | null;
  partnerId: string | null;
  tokensRedeemed: number;
  gallonsReceived: number;
  redemptionDate: Date;
  locationName: string;
  status: 'pending' | 'confirmed' | 'fulfilled' | 'cancelled';
  confirmationTimestamp: Date | null;
  fulfillmentTimestamp: Date | null;
  pickupDate: Date | null;
}

const DeliveryPaymentForm = ({ 
  redemptionId, 
  onSuccess 
}: { 
  redemptionId: string;
  onSuccess: (redemptionId: string) => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    if (!stripe || !elements) {
      setIsProcessing(false);
      return;
    }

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
      toast({
        title: "Payment Successful!",
        description: "Now burning tokens and finalizing your delivery order...",
      });
      
      // Use the redemption ID that was passed as a prop
      if (redemptionId) {
        onSuccess(redemptionId);
      } else {
        toast({
          title: "Error",
          description: "Payment succeeded but order details are missing. Please contact support.",
          variant: "destructive",
        });
      }
    }
    
    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        className="w-full bg-green-600 hover:bg-green-700"
        data-testid="button-submit-delivery-payment"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
            Processing Payment...
          </>
        ) : (
          `Complete Payment & Burn Tokens`
        )}
      </Button>
    </form>
  );
};

export default function TokenRedemption() {
  const wallet = useWallet();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [tokensToRedeem, setTokensToRedeem] = useState(128);
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [redemptionType, setRedemptionType] = useState<"pickup" | "delivery">("pickup");
  
  // Delivery-specific state
  const [numberOfCases, setNumberOfCases] = useState(1); // Number of 6-packs
  const [shippingAddress, setShippingAddress] = useState({
    name: "",
    street: "",
    street2: "",
    city: "",
    state: "",
    zip: "",
    country: "US",
    phone: "",
  });
  const [shippingCosts, setShippingCosts] = useState<{
    cases: number;
    tokensPerCase: number;
    tokensToRedeem: number;
    containerCostPerCase: number;
    containerCost: number;
    shippingCost: number;
    handlingFee: number;
    totalCost: number;
  } | null>(null);
  const [clientSecret, setClientSecret] = useState<string>("");
  const [deliveryRedemptionId, setDeliveryRedemptionId] = useState<string>("");
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);
  const [showConfirmationDialog, setShowConfirmationDialog] = useState(false);
  const [confirmedOrderData, setConfirmedOrderData] = useState<{
    orderId: string;
    cases: number;
    tokensRedeemed: number;
    shippingAddress: {
      name: string;
      street: string;
      street2?: string;
      city: string;
      state: string;
      zip: string;
      phone?: string;
    };
    containerCost: number;
    shippingCost: number;
    handlingFee: number;
    totalCost: number;
  } | null>(null);

  // Get token balance from database (simulation mode)
  const { data: tokenData, isLoading: isLoadingBalance } = useQuery({
    queryKey: ["/api/tokens/user"],
    refetchInterval: 30000,
  });
  
  const blockchainBalance = (tokenData as any)?.balance || 0;

  const { data: redemptionLocations } = useQuery<{
    wells: RedemptionLocation[];
    partners: RedemptionLocation[];
  }>({
    queryKey: ["/api/redemption-locations"],
    refetchInterval: 300000,
  });

  const { data: userRedemptions } = useQuery<Redemption[]>({
    queryKey: ["/api/redemptions/user"],
    refetchInterval: 30000,
  });

  // Auto-select Genesis Well when locations load (single-well model)
  useEffect(() => {
    if (redemptionLocations?.wells && redemptionLocations.wells.length > 0 && !selectedLocationId) {
      // Auto-select the first (and only) well - the Genesis Well
      setSelectedLocationId(redemptionLocations.wells[0].id);
    }
  }, [redemptionLocations, selectedLocationId]);

  const verifyWalletMutation = useMutation({
    mutationFn: async () => {
      if (!wallet.publicKey || !wallet.signMessage) {
        throw new Error("Wallet not connected or doesn't support message signing");
      }

      const walletAddress = wallet.publicKey.toString();
      
      // Step 1: Request challenge from backend
      console.log('[WalletVerification] Requesting challenge...');
      const challengeResponse = await apiRequest("POST", "/api/wallet/challenge", {
        walletAddress,
      });
      
      const { message, nonce } = await challengeResponse.json();
      console.log('[WalletVerification] Challenge received, nonce:', nonce);
      
      // Step 2: Sign message with user's wallet
      toast({
        title: "Wallet Verification Required",
        description: "Please sign the message in your wallet to verify ownership.",
      });
      
      const messageBytes = new TextEncoder().encode(message);
      const signature = await wallet.signMessage(messageBytes);
      
      // Convert signature to base58
      const bs58 = await import('bs58');
      const signatureBase58 = bs58.default.encode(signature);
      
      console.log('[WalletVerification] Message signed, verifying...');
      
      // Step 3: Verify signature with backend
      // NOTE: Backend uses server-stored message (not client-provided) for security
      const verifyResponse = await apiRequest("POST", "/api/wallet/verify", {
        walletAddress,
        signature: signatureBase58,
      });
      
      return await verifyResponse.json();
    },
    onSuccess: () => {
      toast({
        title: "Wallet Verified",
        description: "Your wallet has been cryptographically verified. You can now redeem tokens.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
    onError: (error: any) => {
      console.error('[WalletVerification] Error:', error);
      toast({
        title: "Verification Failed",
        description: error.message || "Failed to verify wallet. Please try again.",
        variant: "destructive",
      });
    },
  });

  const redeemMutation = useMutation({
    mutationFn: async (data: { tokensRedeemed: number; wellId?: string; partnerId?: string }) => {
      try {
        // Step 1: Pre-validate redemption with backend (ensures auth and validation)
        const validationResponse = await apiRequest("POST", "/api/redemptions/validate", {
          tokensRedeemed: data.tokensRedeemed,
          wellId: data.wellId,
          partnerId: data.partnerId,
        });
        
        const preValidation = await validationResponse.json() as { valid: boolean; message?: string };
        
        if (!preValidation.valid) {
          throw new Error(preValidation.message || "Redemption validation failed");
        }
        
        // Step 2: Determine mode and handle token burning
        const walletAddress = wallet.publicKey?.toString();
        let burnTxSignature: string | undefined;
        
        if (walletAddress && wallet.signTransaction) {
          // CLIENT-SIDE BURNING: User signs burn transaction in their wallet
          console.log('[Redemption] Wallet connected - burning tokens client-side');
          console.log('[Redemption] Wallet:', walletAddress);
          
          // Import required Solana libraries
          const { Connection, PublicKey, Transaction } = await import('@solana/web3.js');
          const { getAssociatedTokenAddress, createBurnInstruction } = await import('@solana/spl-token');
          const { RPC_ENDPOINT } = await import('@/lib/solana');
          
          // Get G69 mint address from environment
          const g69MintAddress = import.meta.env.VITE_G69_MINT_ADDRESS || 'HWyW9rxMCU3RTTz79o4xppBPAqjGfCBkBMPjJNwz4jC9';
          const mint = new PublicKey(g69MintAddress);
          const owner = new PublicKey(walletAddress);
          
          // Create connection first (needed for checks)
          const connection = new Connection(RPC_ENDPOINT, 'confirmed');
          
          // Get user's token account
          const tokenAccount = await getAssociatedTokenAddress(mint, owner);
          
          // CRITICAL PRE-CHECK: Verify token account exists on-chain
          console.log('[Redemption] Checking on-chain token account...');
          const accountInfo = await connection.getAccountInfo(tokenAccount);
          
          if (!accountInfo) {
            throw new Error(
              `No on-chain G69 tokens found in your wallet. ` +
              `You have ${blockchainBalance} tokens in your database balance, but they haven't been minted to the blockchain yet. ` +
              `Please purchase tokens on-chain first to create your token account, or contact support to sync your balance.`
            );
          }
          
          // CRITICAL PRE-CHECK: Verify sufficient on-chain balance
          console.log('[Redemption] Checking on-chain balance...');
          const tokenBalance = await connection.getTokenAccountBalance(tokenAccount);
          const onChainBalance = tokenBalance.value.uiAmount || 0;
          
          console.log('[Redemption] On-chain balance:', onChainBalance, 'tokens');
          console.log('[Redemption] Database balance:', blockchainBalance, 'tokens');
          console.log('[Redemption] Attempting to burn:', data.tokensRedeemed, 'tokens');
          
          if (onChainBalance < data.tokensRedeemed) {
            throw new Error(
              `Insufficient on-chain balance. Your wallet has ${onChainBalance} G69 tokens on-chain, ` +
              `but you're trying to redeem ${data.tokensRedeemed} tokens. ` +
              `Database shows ${blockchainBalance} tokens. Please purchase tokens on-chain or contact support.`
            );
          }
          
          console.log('[Redemption] ✅ Pre-checks passed - creating burn transaction...');
          
          // Create burn instruction (9 decimals for SPL token standard)
          const burnIx = createBurnInstruction(
            tokenAccount,
            mint,
            owner,
            data.tokensRedeemed * Math.pow(10, 9)
          );
          const transaction = new Transaction().add(burnIx);
          transaction.feePayer = owner;
          
          // Get recent blockhash
          const { blockhash } = await connection.getLatestBlockhash('confirmed');
          transaction.recentBlockhash = blockhash;
          
          // Request user to sign transaction
          toast({
            title: "Approve Transaction",
            description: "Please approve the token burn in your wallet.",
          });
          
          const signedTx = await wallet.signTransaction(transaction);
          
          // Send transaction
          const rawTransaction = signedTx.serialize();
          burnTxSignature = await connection.sendRawTransaction(rawTransaction);
          
          console.log('[Redemption] ✅ Burn transaction sent! Signature:', burnTxSignature);
          console.log('[Redemption] View TX: https://explorer.solana.com/tx/' + burnTxSignature + '?cluster=testnet');
          
          // Wait for confirmation
          await connection.confirmTransaction(burnTxSignature, 'confirmed');
          console.log('[Redemption] ✅ Burn confirmed on-chain');
        } else {
          console.log('[Redemption] No wallet - backend will use simulation mode (database-only)');
        }
        
        // Step 3: Send burn signature to backend for verification and recording
        const recordResponse = await apiRequest("POST", "/api/redemptions", {
          ...data,
          walletAddress,
          burnTxSignature,
        });
        
        return await recordResponse.json();
      } catch (error: any) {
        console.error('Redemption failed:', error);
        throw new Error(error.message || "Failed to process redemption");
      }
    },
    onSuccess: () => {
      toast({
        title: "Redemption Successful",
        description: `You have successfully redeemed ${tokensToRedeem} tokens (${(tokensToRedeem / 128).toFixed(1)} gallons) of water!`,
      });
      // Invalidate tokens query to refresh balance on dashboard
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/redemptions/user"] });
      setTokensToRedeem(128);
      setSelectedLocationId("");
      // Navigate to main dashboard to see updated balance
      setLocation("/");
    },
    onError: async (error: any) => {
      // Check if error is due to missing wallet verification
      if (error.message?.includes('Wallet verification required') || error.message?.includes('verify your wallet')) {
        toast({
          title: "Wallet Verification Required",
          description: "Starting wallet verification process...",
        });
        
        // Automatically trigger wallet verification
        try {
          await verifyWalletMutation.mutateAsync();
          
          // After successful verification, retry the redemption
          toast({
            title: "Verification Complete",
            description: "Please try your redemption again.",
          });
        } catch (verifyError) {
          // Verification failed, error already shown by verifyWalletMutation
        }
      } else {
        toast({
          title: "Redemption Failed",
          description: error.message || "Failed to redeem tokens. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Calculate shipping mutation
  const calculateShippingMutation = useMutation({
    mutationFn: async ({ address, cases }: { address: typeof shippingAddress, cases: number }) => {
      const response = await apiRequest("POST", "/api/redemptions/delivery/calculate-shipping", {
        address,
        cases,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setShippingCosts({
        cases: data.cases,
        tokensPerCase: data.tokensPerCase,
        tokensToRedeem: data.tokensToRedeem,
        containerCostPerCase: data.containerCostPerCase,
        containerCost: data.containerCost,
        shippingCost: data.shippingCost,
        handlingFee: data.handlingFee,
        totalCost: data.totalCost,
      });
      
      // Auto-fill the "Tokens to Redeem" input with calculated amount
      setTokensToRedeem(data.tokensToRedeem);
      
      toast({
        title: "Shipping Calculated",
        description: `${data.cases} case(s) × ${data.tokensPerCase} tokens = ${data.tokensToRedeem} tokens to burn. Total cost: $${data.totalCost.toFixed(2)}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Shipping Calculation Failed",
        description: error.message || "Failed to calculate shipping. Please check your address.",
        variant: "destructive",
      });
    },
  });

  // FIXED: Delivery redemption mutation - payment FIRST, then token burn
  // Step 1: Create payment intent (no token burn yet)
  const deliveryRedeemMutation = useMutation({
    mutationFn: async () => {
      const walletAddress = wallet.publicKey?.toString();
      
      if (!shippingCosts) {
        throw new Error("Please calculate shipping costs first");
      }
      
      // Create delivery redemption WITHOUT burning tokens yet
      // The backend will create the payment intent and calculate tokens from cases
      const response = await apiRequest("POST", "/api/redemptions/delivery/create", {
        cases: shippingCosts.cases,
        shippingAddress,
        walletAddress,
        // NOTE: No burnTxSignature yet - tokens will be burned AFTER payment
        // NOTE: Backend calculates tokensRedeemed server-side from cases (security)
      });
      
      return await response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.paymentIntent.clientSecret);
      setDeliveryRedemptionId(data.redemption.id);
      
      // CRITICAL: Freeze order data NOW (before user can change form)
      // This ensures confirmation dialog shows the correct data that was paid for
      if (shippingCosts) {
        setConfirmedOrderData({
          orderId: data.redemption.id,
          cases: shippingCosts.cases,
          tokensRedeemed: shippingCosts.tokensToRedeem,
          shippingAddress: {
            name: shippingAddress.name,
            street: shippingAddress.street,
            street2: shippingAddress.street2 || undefined,
            city: shippingAddress.city,
            state: shippingAddress.state,
            zip: shippingAddress.zip,
            phone: shippingAddress.phone || undefined,
          },
          containerCost: shippingCosts.containerCost,
          shippingCost: shippingCosts.shippingCost,
          handlingFee: shippingCosts.handlingFee,
          totalCost: shippingCosts.totalCost,
        });
      }
      
      toast({
        title: "Delivery Payment Required",
        description: "Please complete payment. Tokens will be burned after successful payment.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Create Delivery Order",
        description: error.message || "Failed to create delivery redemption. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Step 2: After payment succeeds, burn tokens and complete redemption
  const finalizeDeliveryMutation = useMutation({
    mutationFn: async (redemptionId: string) => {
      // Defensive check: reject empty redemption IDs
      if (!redemptionId || redemptionId.trim() === '') {
        throw new Error('Invalid redemption ID. Please try creating your order again.');
      }
      
      // Defensive check: ensure we have frozen order data
      if (!confirmedOrderData) {
        throw new Error('Order data missing. Please try creating your order again.');
      }
      
      // Defensive check: ensure redemption ID matches
      if (confirmedOrderData.orderId !== redemptionId) {
        throw new Error('Order ID mismatch. Please contact support.');
      }
      
      // NOW burn the tokens since payment succeeded
      const walletAddress = wallet.publicKey?.toString();
      let burnTxSignature: string | undefined;
      
      if (walletAddress && wallet.signTransaction) {
        const { Connection, PublicKey, Transaction } = await import('@solana/web3.js');
        const { getAssociatedTokenAddress, createBurnInstruction } = await import('@solana/spl-token');
        const { RPC_ENDPOINT } = await import('@/lib/solana');
        
        const g69MintAddress = import.meta.env.VITE_G69_MINT_ADDRESS || 'HWyW9rxMCU3RTTz79o4xppBPAqjGfCBkBMPjJNwz4jC9';
        const mint = new PublicKey(g69MintAddress);
        const owner = new PublicKey(walletAddress);
        
        const connection = new Connection(RPC_ENDPOINT, 'confirmed');
        const tokenAccount = await getAssociatedTokenAddress(mint, owner);
        
        // CRITICAL: Use frozen order data to prevent manipulation
        // Burn the exact amount that was paid for, not mutable form state
        const burnInstruction = createBurnInstruction(
          tokenAccount,
          mint,
          owner,
          confirmedOrderData.tokensRedeemed * Math.pow(10, 9)
        );
        
        const transaction = new Transaction().add(burnInstruction);
        const { blockhash } = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = owner;
        
        const signedTx = await wallet.signTransaction(transaction);
        burnTxSignature = await connection.sendRawTransaction(signedTx.serialize());
        
        await connection.confirmTransaction(burnTxSignature, 'confirmed');
      }
      
      // Finalize delivery redemption with burn signature
      const response = await apiRequest("POST", "/api/redemptions/delivery/finalize", {
        redemptionId,
        burnTxSignature,
      });
      
      return await response.json();
    },
    onSuccess: () => {
      // Show confirmation dialog with frozen order data
      // (Data was captured in deliveryRedeemMutation to prevent state drift)
      if (confirmedOrderData) {
        setShowConfirmationDialog(true);
      }
      
      // Clear payment state
      setClientSecret("");
      setDeliveryRedemptionId("");
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/redemptions/user"] });
    },
    onError: async (error: any) => {
      // Check if error is due to missing wallet verification
      if (error.message?.includes('Wallet verification required') || error.message?.includes('verify your wallet')) {
        toast({
          title: "Wallet Verification Required",
          description: "Starting wallet verification process...",
        });
        
        // Automatically trigger wallet verification
        try {
          await verifyWalletMutation.mutateAsync();
          
          // After successful verification, inform user to retry
          toast({
            title: "Verification Complete",
            description: "Your wallet is now verified. Please complete the payment again.",
          });
        } catch (verifyError) {
          // Verification failed, error already shown by verifyWalletMutation
        }
      } else {
        toast({
          title: "Token Burn Failed",
          description: error.message || "Failed to burn tokens. Please contact support.",
          variant: "destructive",
        });
      }
    },
  });

  const handleCalculateShipping = () => {
    if (!shippingAddress.name || !shippingAddress.street || !shippingAddress.city || 
        !shippingAddress.state || !shippingAddress.zip) {
      toast({
        title: "Incomplete Address",
        description: "Please fill in all required address fields.",
        variant: "destructive",
      });
      return;
    }
    setIsCalculatingShipping(true);
    calculateShippingMutation.mutate({ address: shippingAddress, cases: numberOfCases });
    setIsCalculatingShipping(false);
  };

  const handleDeliveryRedeem = () => {
    if (!shippingCosts) {
      toast({
        title: "Calculate Shipping First",
        description: "Please calculate shipping costs before proceeding.",
        variant: "destructive",
      });
      return;
    }

    if (tokensToRedeem < 128) {
      toast({
        title: "Minimum Redemption",
        description: "Minimum redemption is 128 tokens (1 gallon).",
        variant: "destructive",
      });
      return;
    }

    const userBalance = blockchainBalance || 0;
    if (tokensToRedeem > userBalance) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough tokens for this redemption.",
        variant: "destructive",
      });
      return;
    }

    deliveryRedeemMutation.mutate();
  };

  const handleRedeem = () => {
    if (!selectedLocationId) {
      toast({
        title: "Location Required",
        description: "Please select a redemption location.",
        variant: "destructive",
      });
      return;
    }

    if (tokensToRedeem < 128) {
      toast({
        title: "Minimum Redemption",
        description: "Minimum redemption is 128 tokens (1 gallon).",
        variant: "destructive",
      });
      return;
    }

    const userBalance = blockchainBalance || 0;
    if (tokensToRedeem > userBalance) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough tokens for this redemption.",
        variant: "destructive",
      });
      return;
    }

    const selectedLocation = [...((redemptionLocations as any)?.wells || []), ...((redemptionLocations as any)?.partners || [])]
      .find((loc: RedemptionLocation) => loc.id === selectedLocationId);

    const redemptionData = {
      tokensRedeemed: tokensToRedeem,
      ...(selectedLocation?.type === "well" ? { wellId: selectedLocationId } : { partnerId: selectedLocationId }),
    };

    redeemMutation.mutate(redemptionData);
  };

  const userBalance = blockchainBalance || 0;
  const gallonsFromTokens = tokensToRedeem / 128;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" data-testid="badge-status-pending">Pending Confirmation</Badge>;
      case 'confirmed':
        return <Badge variant="default" data-testid="badge-status-confirmed">Confirmed</Badge>;
      case 'fulfilled':
        return <Badge variant="outline" data-testid="badge-status-fulfilled">Fulfilled</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" data-testid="badge-status-cancelled">Declined</Badge>;
      default:
        return <Badge data-testid={`badge-status-${status}`}>{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            <i className="fas fa-tint text-facebook-blue mr-3"></i>
            Redeem G69 Tokens
          </h1>
          <p className="text-lg text-gray-600">
            Redeem your G69 tokens for fresh water at verified wells and partner locations. 
            Each token represents one ounce of water (128 tokens = 1 gallon).
          </p>
        </div>

        {isLoadingBalance ? (
          <Card className="bg-white shadow-lg mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-center">
                <div className="animate-spin w-6 h-6 border-2 border-facebook-blue border-t-transparent rounded-full mr-2" />
                <span className="text-gray-600">Loading balance...</span>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-white shadow-lg mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Your Token Balance</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Available Tokens</span>
                  <span className="font-bold text-facebook-blue" data-testid="text-available-tokens">
                    {userBalance.toLocaleString()} G69
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Water Equivalent</span>
                  <span className="font-bold text-green-600" data-testid="text-water-equivalent">
                    {(userBalance / 128).toFixed(1)} gallons
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-900">Redemption Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Redemption Type Selector */}
            <div>
              <Label className="text-base font-medium mb-3 block">Redemption Type</Label>
              <RadioGroup value={redemptionType} onValueChange={(value) => setRedemptionType(value as "pickup" | "delivery")} className="flex gap-4">
                <div className="flex items-center space-x-2 border rounded-lg p-4 flex-1 cursor-pointer hover:bg-gray-50" data-testid="radio-pickup">
                  <RadioGroupItem value="pickup" id="pickup" />
                  <Label htmlFor="pickup" className="cursor-pointer flex items-center gap-2 flex-1">
                    <MapPin className="w-5 h-5 text-facebook-blue" />
                    <div>
                      <div className="font-medium">Pickup</div>
                      <div className="text-xs text-gray-500">Collect at Genesis Well</div>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 border rounded-lg p-4 flex-1 cursor-pointer hover:bg-gray-50" data-testid="radio-delivery">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery" className="cursor-pointer flex items-center gap-2 flex-1">
                    <Truck className="w-5 h-5 text-green-600" />
                    <div>
                      <div className="font-medium">Delivery</div>
                      <div className="text-xs text-gray-500">Shipped to your address</div>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {redemptionType === "pickup" ? (
              <div>
                <Label htmlFor="location" className="text-base font-medium">
                  Redemption Location
                </Label>
              <div className="mt-2">
                {redemptionLocations?.wells && redemptionLocations.wells.length > 0 && (
                  <>
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                      <div className="flex items-start space-x-3">
                        <div className="text-2xl">🌊</div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900" data-testid="text-genesis-well-name">
                            {redemptionLocations.wells[0].name}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            {redemptionLocations.wells[0].distance} • {redemptionLocations.wells[0].hours}
                          </p>
                          <p className="text-xs text-blue-600 mt-2">
                            ✓ Verified Genesis Well • Pure artesian water
                          </p>
                        </div>
                      </div>
                    </div>
                    <Link 
                      href={`/wells/${redemptionLocations.wells[0].id}`}
                      className="inline-flex items-center gap-1 text-sm text-facebook-blue hover:underline mt-2"
                      data-testid="link-view-well-profile"
                    >
                      <ExternalLink className="w-3 h-3" />
                      View water quality tests for this location
                    </Link>
                  </>
                )}
              </div>
            </div>
            ) : (
              // Delivery Form
              <div className="space-y-4">
                {/* Case Selection */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Select Quantity</h3>
                  <div className="space-y-2">
                    <Label htmlFor="number-of-cases">Number of Cases (6 bottles per case)</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        id="number-of-cases"
                        type="number"
                        min={1}
                        max={10}
                        value={numberOfCases}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          setNumberOfCases(Math.max(1, Math.min(10, val)));
                          setShippingCosts(null); // Reset shipping costs when cases change
                        }}
                        className="w-32"
                        data-testid="input-number-of-cases"
                      />
                      <div className="text-sm text-gray-600">
                        <div><strong>{numberOfCases} case(s)</strong> = {numberOfCases * 6} bottles</div>
                        <div className="text-xs text-blue-600 mt-1">
                          Tokens to burn: <strong>{numberOfCases * 204}</strong> (34oz × 6 bottles per case)
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <h3 className="font-semibold text-gray-900">Shipping Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="shipping-name">Full Name *</Label>
                    <Input
                      id="shipping-name"
                      value={shippingAddress.name}
                      onChange={(e) => setShippingAddress({...shippingAddress, name: e.target.value})}
                      placeholder="John Doe"
                      data-testid="input-shipping-name"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="shipping-street">Street Address *</Label>
                    <Input
                      id="shipping-street"
                      value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({...shippingAddress, street: e.target.value})}
                      placeholder="123 Main St"
                      data-testid="input-shipping-street"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="shipping-street2">Apt/Suite (Optional)</Label>
                    <Input
                      id="shipping-street2"
                      value={shippingAddress.street2}
                      onChange={(e) => setShippingAddress({...shippingAddress, street2: e.target.value})}
                      placeholder="Apt 4B"
                      data-testid="input-shipping-street2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipping-city">City *</Label>
                    <Input
                      id="shipping-city"
                      value={shippingAddress.city}
                      onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                      placeholder="New York"
                      data-testid="input-shipping-city"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipping-state">State *</Label>
                    <Input
                      id="shipping-state"
                      value={shippingAddress.state}
                      onChange={(e) => setShippingAddress({...shippingAddress, state: e.target.value.toUpperCase()})}
                      placeholder="NY"
                      maxLength={2}
                      data-testid="input-shipping-state"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipping-zip">ZIP Code *</Label>
                    <Input
                      id="shipping-zip"
                      value={shippingAddress.zip}
                      onChange={(e) => setShippingAddress({...shippingAddress, zip: e.target.value})}
                      placeholder="10001"
                      data-testid="input-shipping-zip"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipping-phone">Phone (Optional)</Label>
                    <Input
                      id="shipping-phone"
                      value={shippingAddress.phone}
                      onChange={(e) => setShippingAddress({...shippingAddress, phone: e.target.value})}
                      placeholder="(555) 123-4567"
                      data-testid="input-shipping-phone"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleCalculateShipping}
                  disabled={isCalculatingShipping}
                  className="w-full bg-green-600 hover:bg-green-700"
                  data-testid="button-calculate-shipping"
                >
                  {isCalculatingShipping ? "Calculating..." : "Calculate Shipping"}
                </Button>
                {shippingCosts && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Delivery Costs</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between text-blue-600 mb-2">
                        <span>Tokens to Burn:</span>
                        <span className="font-semibold" data-testid="text-tokens-to-burn">{shippingCosts.tokensToRedeem} tokens</span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span>{shippingCosts.cases} case(s) × {shippingCosts.tokensPerCase} tokens/case</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Containers ({shippingCosts.cases} × ${shippingCosts.containerCostPerCase.toFixed(2)}):</span>
                        <span data-testid="text-container-cost">${shippingCosts.containerCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span data-testid="text-shipping-cost">${shippingCosts.shippingCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Handling:</span>
                        <span data-testid="text-handling-fee">${shippingCosts.handlingFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold border-t pt-1 mt-1">
                        <span>Total Delivery Cost:</span>
                        <span data-testid="text-total-delivery-cost">${shippingCosts.totalCost.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <Label htmlFor="tokensToRedeem" className="text-base font-medium">
                Tokens to Redeem
              </Label>
              <div className="mt-2">
                <Input
                  id="tokensToRedeem"
                  type="number"
                  value={tokensToRedeem}
                  onChange={(e) => setTokensToRedeem(parseInt(e.target.value) || 128)}
                  min={128}
                  max={userBalance}
                  step={128}
                  className="text-lg"
                  data-testid="input-tokens-redeem"
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Minimum: 128 tokens (1 gallon) | Available: {userBalance.toLocaleString()} tokens
              </p>
            </div>

            <div>
              <Label className="text-base font-medium mb-3 block">Quick Select</Label>
              <div className="grid grid-cols-3 gap-2">
                {[128, 256, 512, 1024, 2048, 4096].filter(amount => amount <= userBalance).map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    onClick={() => setTokensToRedeem(amount)}
                    className={`${
                      tokensToRedeem === amount
                        ? "bg-facebook-blue text-white border-facebook-blue"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                    data-testid={`button-preset-redeem-${amount}`}
                  >
                    {amount} tokens
                    <br />
                    <span className="text-xs">({(amount / 128)} gal)</span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Redemption Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Tokens to redeem:</span>
                  <span data-testid="text-summary-tokens">{tokensToRedeem.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Water volume:</span>
                  <span data-testid="text-summary-gallons">{gallonsFromTokens.toFixed(1)} gallons</span>
                </div>
                <div className="flex justify-between">
                  <span>Remaining balance:</span>
                  <span data-testid="text-remaining-balance">{(userBalance - tokensToRedeem).toLocaleString()} tokens</span>
                </div>
              </div>
            </div>

            <Button
              onClick={redemptionType === "pickup" ? handleRedeem : handleDeliveryRedeem}
              disabled={
                redemptionType === "pickup"
                  ? redeemMutation.isPending ||
                    !selectedLocationId ||
                    tokensToRedeem < 128 ||
                    tokensToRedeem > userBalance
                  : deliveryRedeemMutation.isPending ||
                    !shippingCosts ||
                    tokensToRedeem < 128 ||
                    tokensToRedeem > userBalance
              }
              className={`w-full text-lg py-3 ${
                redemptionType === "pickup"
                  ? "bg-facebook-blue hover:bg-facebook-light-blue"
                  : "bg-green-600 hover:bg-green-700"
              }`}
              data-testid="button-redeem-tokens"
            >
              {(redeemMutation.isPending || deliveryRedeemMutation.isPending) ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Processing {redemptionType === "pickup" ? "Redemption" : "Delivery"}...
                </>
              ) : (
                <>
                  {redemptionType === "pickup" ? (
                    <>
                      <i className="fas fa-tint mr-2"></i>
                      Redeem {tokensToRedeem} Tokens ({gallonsFromTokens.toFixed(1)} gallons)
                    </>
                  ) : (
                    <>
                      <Truck className="w-5 h-5 mr-2 inline" />
                      Burn Tokens & Pay for Delivery
                    </>
                  )}
                </>
              )}
            </Button>

            <div className="text-center text-sm text-gray-500">
              <i className="fas fa-shield-alt mr-1"></i>
              Secure redemption at verified locations
            </div>

            {/* Stripe Payment Form for Delivery */}
            {clientSecret && deliveryRedemptionId && redemptionType === "delivery" && (
              <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-4">
                  Complete Payment for Delivery
                </h4>
                <p className="text-sm text-gray-600 mb-4">
                  After payment succeeds, your tokens will be burned and your order will be processed.
                </p>
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <DeliveryPaymentForm 
                    redemptionId={deliveryRedemptionId}
                    onSuccess={(redemptionId: string) => {
                      finalizeDeliveryMutation.mutate(redemptionId);
                    }}
                  />
                </Elements>
              </div>
            )}

            {/* Redemption History */}
            {userRedemptions && userRedemptions.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="text-lg font-bold text-gray-900 mb-4" data-testid="heading-redemption-history">
                  <i className="fas fa-history text-facebook-blue mr-2"></i>
                  Recent Redemptions
                </h4>
                <div className="space-y-3">
                  {userRedemptions.map((redemption) => (
                    <div 
                      key={redemption.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                      data-testid={`card-redemption-${redemption.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900" data-testid={`text-location-${redemption.id}`}>
                            {redemption.locationName}
                          </span>
                          {getStatusBadge(redemption.status)}
                        </div>
                        <div className="flex gap-4 text-sm text-gray-600">
                          <span data-testid={`text-tokens-${redemption.id}`}>
                            {redemption.tokensRedeemed} tokens
                          </span>
                          <span data-testid={`text-gallons-${redemption.id}`}>
                            {redemption.gallonsReceived.toFixed(2)} gallons
                          </span>
                          <span data-testid={`text-date-${redemption.id}`}>
                            {redemption.redemptionDate ? new Date(redemption.redemptionDate).toLocaleDateString() : 'Unknown'}
                          </span>
                        </div>
                        {redemption.status === 'pending' && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Waiting for well owner confirmation
                          </p>
                        )}
                        {redemption.status === 'confirmed' && redemption.pickupDate && (
                          <p className="text-xs text-green-600 mt-1">
                            Pickup scheduled for {new Date(redemption.pickupDate).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delivery Confirmation Dialog */}
      <Dialog open={showConfirmationDialog} onOpenChange={setShowConfirmationDialog}>
        <DialogContent className="max-w-2xl" data-testid="dialog-delivery-confirmation">
          <DialogHeader>
            <DialogTitle className="text-2xl text-green-600">
              ✓ Delivery Order Confirmed!
            </DialogTitle>
            <DialogDescription className="text-base">
              Your water is being prepared for shipment. Check your email for details.
            </DialogDescription>
          </DialogHeader>

          {confirmedOrderData && (
            <div className="space-y-6 py-4">
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200">
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                  Order #{confirmedOrderData.orderId.substring(0, 8).toUpperCase()}
                </h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-600 dark:text-gray-400">Cases:</div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    {confirmedOrderData.cases} case{confirmedOrderData.cases > 1 ? 's' : ''} 
                    ({confirmedOrderData.cases * 6} bottles × 34oz)
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Tokens Burned:</div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    {confirmedOrderData.tokensRedeemed.toLocaleString()} G69
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Water Amount:</div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    {(confirmedOrderData.tokensRedeemed / 128).toFixed(2)} gallons
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-start gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-gray-600 dark:text-gray-400 mt-0.5" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">Shipping To</h3>
                </div>
                <div className="ml-7 text-sm space-y-1 text-gray-700 dark:text-gray-300" data-testid="text-confirmation-address">
                  <p className="font-medium">{confirmedOrderData.shippingAddress.name}</p>
                  <p>{confirmedOrderData.shippingAddress.street}</p>
                  {confirmedOrderData.shippingAddress.street2 && (
                    <p>{confirmedOrderData.shippingAddress.street2}</p>
                  )}
                  <p>
                    {confirmedOrderData.shippingAddress.city}, {confirmedOrderData.shippingAddress.state} {confirmedOrderData.shippingAddress.zip}
                  </p>
                  {confirmedOrderData.shippingAddress.phone && (
                    <p>Phone: {confirmedOrderData.shippingAddress.phone}</p>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Payment Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Container Cost:</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      ${confirmedOrderData.containerCost.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Shipping Cost:</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      ${confirmedOrderData.shippingCost.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Handling Fee:</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      ${confirmedOrderData.handlingFee.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-300 dark:border-gray-600 text-base font-semibold">
                    <span className="text-gray-900 dark:text-gray-100">Total Paid:</span>
                    <span className="text-green-600 dark:text-green-400">
                      ${confirmedOrderData.totalCost.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>📧 Confirmation Email Sent</strong>
                  <br />
                  A detailed order confirmation with tracking updates has been sent to your email. 
                  We'll notify you when your water ships!
                </p>
              </div>

              <Button 
                onClick={() => {
                  setShowConfirmationDialog(false);
                  setConfirmedOrderData(null);
                }}
                className="w-full bg-green-600 hover:bg-green-700"
                data-testid="button-close-confirmation"
              >
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}