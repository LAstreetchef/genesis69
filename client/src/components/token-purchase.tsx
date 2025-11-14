import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function TokenPurchase() {
  const [tokenAmount, setTokenAmount] = useState(1000);
  
  const { data: priceData } = useQuery({
    queryKey: ["/api/tokens/price"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: networkStats } = useQuery({
    queryKey: ["/api/network/stats"],
    refetchInterval: 30000,
  });

  const currentPrice = (priceData as any)?.price || 0;
  const totalCost = tokenAmount * currentPrice;

  const handlePurchase = () => {
    // Redirect to checkout page with token amount
    const url = new URL('/checkout', window.location.origin);
    url.searchParams.set('amount', tokenAmount.toString());
    window.location.href = url.toString();
  };

  return (
    <Card className="bg-white shadow-lg">
      <CardContent className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">
          <i className="fas fa-shopping-cart text-facebook-blue mr-2"></i>
          Purchase G69 Tokens
        </h3>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center mb-2">
            <i className="fas fa-info-circle text-facebook-blue mr-2"></i>
            <span className="font-medium text-blue-900">Live Pricing Algorithm</span>
          </div>
          <p className="text-sm text-blue-800">
            Token price dynamically adjusts based on network effects: more wells, redemptions, and holders increase value.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="token-amount" className="block text-sm font-medium text-gray-700 mb-2">
              Amount to Purchase
            </Label>
            <div className="relative">
              <Input
                id="token-amount"
                type="number"
                value={tokenAmount}
                onChange={(e) => setTokenAmount(Number(e.target.value))}
                placeholder="1000"
                className="pr-16"
                data-testid="input-token-amount"
              />
              <span className="absolute right-3 top-3 text-gray-500">G69</span>
            </div>
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Total Cost</Label>
            <div className="text-2xl font-bold text-green-600 p-3" data-testid="text-total-cost">
              ${totalCost.toFixed(2)} USD
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Price Breakdown</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Base Rate (Genesis Well):</span>
              <span>$0.0075/token</span>
            </div>
            <div className="flex justify-between">
              <span>Network Effect Multiplier:</span>
              <span>+{networkStats ? ((Math.log(((networkStats as any)?.totalWells || 0) + 1) * 0.02 * 100).toFixed(1)) : '0.0'}%</span>
            </div>
            <div className="flex justify-between">
              <span>Holder Multiplier:</span>
              <span>+{networkStats ? (((networkStats as any)?.tokenHolders * 0.01).toFixed(1)) : '0.0'}%</span>
            </div>
            <div className="flex justify-between">
              <span>Redemption Activity:</span>
              <span>+{networkStats ? (((networkStats as any)?.dailyRedemptions * 0.001).toFixed(1)) : '0.0'}%</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-medium">
              <span>Current Price:</span>
              <span data-testid="text-current-price">${currentPrice.toFixed(6)}/token</span>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={handlePurchase}
          className="w-full mt-6 bg-facebook-blue hover:bg-facebook-light-blue text-white font-medium"
          disabled={!currentPrice || tokenAmount <= 0}
          data-testid="button-purchase-tokens"
        >
          <i className="fas fa-credit-card mr-2"></i>
          Purchase with Stripe
        </Button>
      </CardContent>
    </Card>
  );
}
