import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import NavigationHeader from "@/components/navigation-header";

export default function TokenPurchase() {
  const { toast } = useToast();
  const [tokenAmount, setTokenAmount] = useState(1000);

  const { data: networkStats } = useQuery({
    queryKey: ["/api/network/analytics"],
    refetchInterval: 30000,
  });

  const { data: userTokens } = useQuery({
    queryKey: ["/api/tokens/user"],
    refetchInterval: 30000,
  });

  const currentPrice = (networkStats as any)?.currentPrice || 0;
  const baseAmount = tokenAmount * currentPrice;
  const platformFee = baseAmount * 0.042; // 4.2% platform fee
  const totalCost = baseAmount + platformFee;
  const effectivePricePerToken = totalCost / tokenAmount;

  const handlePurchase = () => {
    if (tokenAmount < 1 || tokenAmount > 100000) {
      toast({
        title: "Invalid Amount",
        description: "Token amount must be between 1 and 100,000.",
        variant: "destructive",
      });
      return;
    }

    // Redirect to checkout page with amount
    window.location.href = `/checkout?amount=${tokenAmount}`;
  };

  const presetAmounts = [100, 500, 1000, 2500, 5000];

  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            <i className="fas fa-coins text-facebook-blue mr-3"></i>
            Purchase G69 Tokens
          </h1>
          <p className="text-lg text-gray-600 mb-3">
            G69 tokens at $0.00249/oz base price (list price) offer <strong className="text-facebook-blue">~36% savings vs retail water</strong> ($0.50/gallon = $0.0039/oz). 
            Trade on DEX OR redeem for water at verified locations.
          </p>
          <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded">
            <p className="text-sm text-green-800">
              <i className="fas fa-badge-check mr-2"></i>
              <strong>Dual Utility:</strong> Market trading access with water redemption functionality at ~36% discount through prepayment vs retail water pricing.
            </p>
          </div>
        </div>

        {/* Asset-Backed RWA Highlight */}
        <Card className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                  <i className="fas fa-certificate text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold">Asset-Backed RWA Token</h3>
                  <p className="text-purple-100">1 G69 = 1 ounce redeemable water</p>
                </div>
              </div>
              <div className="text-right hidden md:block">
                <div className="flex gap-2">
                  <span className="bg-white bg-opacity-20 px-3 py-1 rounded text-sm">✅ Deflationary</span>
                  <span className="bg-white bg-opacity-20 px-3 py-1 rounded text-sm">✅ Audited</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
                <div className="font-bold mb-1">🔒 Verified Wells</div>
                <p className="text-sm text-purple-100">Community verified</p>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
                <div className="font-bold mb-1">🌍 Market Access</div>
                <p className="text-sm text-purple-100">DEX trading Q2 2026</p>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
                <div className="font-bold mb-1">💧 Water Utility</div>
                <p className="text-sm text-purple-100">Physical redemption</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {userTokens && (
          <Card className="bg-white shadow-lg mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Your Current Portfolio</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Token Balance</span>
                  <span className="font-bold text-facebook-blue" data-testid="text-current-balance">
                    {((userTokens as any)?.balance || 0).toLocaleString()} G69
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Portfolio Value</span>
                  <span className="font-bold text-green-600" data-testid="text-portfolio-value">
                    ${(((userTokens as any)?.balance || 0) * currentPrice).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-900">Purchase Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-facebook-gray rounded-lg p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">List Price (Base)</span>
                  <span className="font-bold" data-testid="text-token-price">
                    ${currentPrice.toFixed(6)}/token
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Platform Fee</span>
                  <span className="text-sm text-gray-700">4.2%</span>
                </div>
                <div className="flex justify-between items-center border-t pt-2">
                  <span className="text-gray-900 font-medium">Effective Price (incl. fees)</span>
                  <span className="font-bold text-facebook-blue" data-testid="text-effective-price">
                    ${effectivePricePerToken.toFixed(6)}/token
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  <i className="fas fa-info-circle mr-1"></i>
                  Fractional tokens are rounded down; remainder stays in platform reserve
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="tokenAmount" className="text-base font-medium">
                Number of Tokens to Purchase
              </Label>
              <div className="mt-2">
                <Input
                  id="tokenAmount"
                  type="number"
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(parseInt(e.target.value) || 0)}
                  min={1}
                  max={100000}
                  className="text-lg"
                  data-testid="input-token-amount"
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Minimum: 1 token | Maximum: 100,000 tokens
              </p>
            </div>

            <div>
              <Label className="text-base font-medium mb-3 block">Quick Select</Label>
              <div className="grid grid-cols-5 gap-2">
                {presetAmounts.map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    onClick={() => setTokenAmount(amount)}
                    className={`${
                      tokenAmount === amount
                        ? "bg-facebook-blue text-white border-facebook-blue"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                    data-testid={`button-preset-${amount}`}
                  >
                    {amount.toLocaleString()}
                  </Button>
                ))}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Purchase Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Tokens:</span>
                  <span data-testid="text-summary-tokens">{tokenAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>List price per token:</span>
                  <span data-testid="text-summary-price">${currentPrice.toFixed(6)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Subtotal (tokens × list price):</span>
                  <span>${baseAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Platform fee (4.2%):</span>
                  <span>${platformFee.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Total Cost:</span>
                  <span data-testid="text-total-cost">${totalCost.toFixed(2)}</span>
                </div>
                <div className="text-xs text-gray-500 mt-2 pt-2 border-t">
                  Effective price: ${effectivePricePerToken.toFixed(6)}/token (includes fees)
                </div>
              </div>
            </div>

            <Button
              onClick={handlePurchase}
              disabled={tokenAmount < 1 || tokenAmount > 100000}
              className="w-full bg-facebook-blue hover:bg-facebook-light-blue text-lg py-3"
              data-testid="button-proceed-checkout"
            >
              <i className="fas fa-credit-card mr-2"></i>
              Proceed to Checkout
            </Button>

            <div className="text-center text-sm text-gray-500">
              <i className="fas fa-shield-alt mr-1"></i>
              Secure payment powered by Stripe
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}