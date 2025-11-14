import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";

export default function HeroDashboard() {
  const { data: networkStats, isLoading } = useQuery({
    queryKey: ["/api/network/analytics"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading || !networkStats) {
    return (
      <Card className="bg-white shadow-lg rounded-lg p-8 mb-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-4"></div>
          <div className="h-4 bg-gray-300 rounded mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-300 rounded-lg"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-white shadow-lg rounded-lg p-8 mb-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">G69 = RWA Infrastructure for Water Liquidity</h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          <strong className="text-purple-700">Turn water capacity into tradable on-chain assets.</strong> Genesis6:9 enables 
          token holders to own and redeem verified water rights at <strong className="text-facebook-blue">$0.00249/oz 
          base price (~36% prepayment discount vs retail)</strong>. We convert well water into 
          <strong> digitally transferable RWAs</strong>, giving token holders liquidity privileges similar to trading gold or 
          carbon credits—<strong>but at the ounce level</strong>.
        </p>
      </div>
      
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Token Price Card */}
        <div className="bg-gradient-to-br from-facebook-blue to-facebook-light-blue rounded-lg p-6 text-center text-white">
          <i className="fas fa-coins text-3xl mb-3 opacity-80"></i>
          <h3 className="text-2xl font-bold" data-testid="text-token-price">
            ${(networkStats as any)?.currentPrice?.toFixed(6) || '0.000000'}
          </h3>
          <p className="text-sm opacity-80">G69 Token Price</p>
          <div className="flex items-center justify-center mt-2 text-green-200">
            <i className={`fas ${((networkStats as any)?.priceChange24h || 0) >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} text-xs mr-1`}></i>
            <span className="text-xs" data-testid="text-price-change">
              {((networkStats as any)?.priceChange24h || 0) >= 0 ? '+' : ''}{((networkStats as any)?.priceChange24h || 0).toFixed(1)}% today
            </span>
          </div>
        </div>
        
        {/* Total Wells */}
        <Card className="border shadow-sm">
          <CardContent className="p-6 text-center">
            <i className="fas fa-water text-facebook-blue text-3xl mb-3"></i>
            <h3 className="text-2xl font-bold text-gray-900" data-testid="text-total-wells">
              {(networkStats as any)?.totalWells || 0}
            </h3>
            <p className="text-sm text-gray-600">Verified Wells</p>
            <div className="flex items-center justify-center mt-2 text-green-600">
              <i className="fas fa-arrow-up text-xs mr-1"></i>
              <span className="text-xs" data-testid="text-well-growth">
                +{((networkStats as any)?.wellGrowthMonth || 0)} this month
              </span>
            </div>
          </CardContent>
        </Card>
        
        {/* Token Holders */}
        <Card className="border shadow-sm">
          <CardContent className="p-6 text-center">
            <i className="fas fa-users text-green-500 text-3xl mb-3"></i>
            <h3 className="text-2xl font-bold text-gray-900" data-testid="text-token-holders">
              {((networkStats as any)?.tokenHolders || 0).toLocaleString()}
            </h3>
            <p className="text-sm text-gray-600">Token Holders</p>
            <div className="flex items-center justify-center mt-2 text-green-600">
              <i className={`fas ${((networkStats as any)?.holderGrowth || 0) >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} text-xs mr-1`}></i>
              <span className="text-xs" data-testid="text-holder-growth">
                {((networkStats as any)?.holderGrowth || 0) >= 0 ? '+' : ''}{((networkStats as any)?.holderGrowth || 0).toFixed(1)}% growth
              </span>
            </div>
          </CardContent>
        </Card>
        
        {/* Daily Redemptions */}
        <Card className="border shadow-sm">
          <CardContent className="p-6 text-center">
            <i className="fas fa-exchange-alt text-purple-500 text-3xl mb-3"></i>
            <h3 className="text-2xl font-bold text-gray-900" data-testid="text-daily-redemptions">
              {((networkStats as any)?.dailyRedemptions || 0).toLocaleString()}
            </h3>
            <p className="text-sm text-gray-600">Daily Redemptions</p>
            <div className="flex items-center justify-center mt-2 text-green-600">
              <i className={`fas ${((networkStats as any)?.redemptionGrowthDaily || 0) >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} text-xs mr-1`}></i>
              <span className="text-xs" data-testid="text-redemption-growth">
                {((networkStats as any)?.redemptionGrowthDaily || 0) >= 0 ? '+' : ''}{((networkStats as any)?.redemptionGrowthDaily || 0).toFixed(0)}% vs yesterday
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </Card>
  );
}
