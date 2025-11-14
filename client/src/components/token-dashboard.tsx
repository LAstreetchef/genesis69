import { useQuery } from "@tanstack/react-query";
import { useWallet } from "@solana/wallet-adapter-react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function TokenDashboard() {
  const { publicKey, connected } = useWallet();
  const [, setLocation] = useLocation();

  // Fetch balance from database (simulation mode - balance tracked in DB)
  // Note: In simulation mode, balance is in DB so we don't need wallet connection
  const { data: tokenData, isLoading: isLoadingBalance } = useQuery({
    queryKey: ["/api/tokens/user"],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const { data: priceData } = useQuery({
    queryKey: ["/api/tokens/price"],
    refetchInterval: 30000,
  });

  // Use database balance (simulation mode) - balance comes from database via hybrid architecture
  const tokenBalance = (tokenData as any)?.balance || 0;
  const isLoading = isLoadingBalance;

  if (isLoading) {
    return (
      <Card className="bg-white shadow-lg">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-300 rounded mb-4"></div>
            <div className="h-12 bg-gray-300 rounded mb-6"></div>
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-300 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  const currentPrice = (priceData as any)?.price || 0;
  const portfolioValue = tokenBalance * currentPrice;
  const redeemableGallons = tokenBalance / 128; // 128 tokens = 1 gallon (1 token = 1 oz)
  const dailyStakingRewards = portfolioValue * 0.001; // 0.1% daily rewards

  return (
    <Card className="bg-white shadow-lg">
      <CardContent className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          <i className="fas fa-wallet text-facebook-blue mr-2"></i>
          Your Token Portfolio
        </h3>
        
        <div className="text-center mb-6">
          <div className="text-3xl font-bold text-facebook-blue" data-testid="text-user-tokens">
            {tokenBalance.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">G69 Tokens Owned</div>
          <div className="text-lg font-medium text-green-600 mt-1" data-testid="text-portfolio-value">
            ${portfolioValue.toFixed(2)} Value
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium">Redeemable Gallons</span>
            <span className="font-bold" data-testid="text-redeemable-gallons">
              {redeemableGallons.toFixed(1)}
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium">Voting Power</span>
            <span className="font-bold" data-testid="text-voting-power">
              {tokenBalance} VP
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium">Staking Rewards</span>
            <span className="font-bold text-green-600" data-testid="text-staking-rewards">
              +${dailyStakingRewards.toFixed(2)}/day
            </span>
          </div>
        </div>
        
        <Button 
          className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"
          data-testid="button-find-redemption"
          onClick={() => setLocation("/redeem")}
        >
          <i className="fas fa-map-marker-alt mr-2"></i>
          Find Redemption Locations
        </Button>

        {tokenBalance === 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center text-blue-800 text-sm">
              <i className="fas fa-info-circle mr-2"></i>
              <span>Purchase G69 tokens to start participating in the network and earn rewards!</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
