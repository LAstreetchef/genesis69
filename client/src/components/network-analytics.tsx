import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NetworkAnalytics() {
  const { data: networkStats, isLoading } = useQuery({
    queryKey: ["/api/network/analytics"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: priceHistory } = useQuery({
    queryKey: ["/api/network/price-history", 7],
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const { data: redemptionLocations } = useQuery({
    queryKey: ["/api/redemption-locations"],
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  if (isLoading) {
    return (
      <Card className="bg-white shadow-lg">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-300 rounded mb-4"></div>
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-6 bg-gray-300 rounded"></div>
              ))}
            </div>
            <div className="h-16 bg-gray-300 rounded mt-6"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white shadow-lg">
      <CardContent className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          <i className="fas fa-chart-bar text-facebook-blue mr-2"></i>
          Network Analytics
        </h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total Supply (Circulating)</span>
            <span className="font-bold text-facebook-blue" data-testid="text-total-supply">
              {((networkStats as any)?.totalSupply || 0).toLocaleString()} G69
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total Network GPM</span>
            <span className="font-bold" data-testid="text-network-gpm">
              {((networkStats as any)?.totalNetworkGpm || 0).toLocaleString()} GPM
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Active Redemption Sites</span>
            <span className="font-bold" data-testid="text-redemption-sites">
              {((networkStats as any)?.activeRedemptionSites || 0).toLocaleString()}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">24h Token Volume</span>
            <span className="font-bold" data-testid="text-token-volume">
              ${((networkStats as any)?.tokenVolume24h || 0).toLocaleString()}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Network Health</span>
            <span className="font-bold text-green-600">
              {((networkStats as any)?.totalWells || 0) > 10 ? 'Excellent' : ((networkStats as any)?.totalWells || 0) > 5 ? 'Good' : 'Growing'}
            </span>
          </div>
        </div>
        
        {/* Simple Chart Representation */}
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Token Price Trend (7 days)</h4>
          <div className="flex items-end space-x-1 h-16">
            {priceHistory && (priceHistory as any)?.length > 0 ? (
              (priceHistory as any)?.slice(0, 7).reverse().map((entry: any, index: number) => {
                const height = Math.max(20, Math.min(100, (Number(entry.price) / 0.01) * 100));
                return (
                  <div 
                    key={index}
                    className="bg-facebook-blue w-3 rounded-t"
                    style={{ height: `${height}%` }}
                    title={`$${Number(entry.price).toFixed(4)}`}
                  />
                );
              })
            ) : (
              // Fallback demonstration bars
              [30, 45, 50, 65, 70, 85, 100].map((height, index) => (
                <div 
                  key={index}
                  className="bg-facebook-blue w-3 rounded-t"
                  style={{ height: `${height}%` }}
                />
              ))
            )}
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>7d ago</span>
            <span>Today</span>
          </div>
        </div>

        {/* Redemption Locations */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            <i className="fas fa-map-marker-alt text-facebook-blue mr-2"></i>
            Nearby Redemption Sites
          </h4>
          
          <div className="space-y-3">
            {redemptionLocations ? (
              [...((redemptionLocations as any)?.wells || []), ...((redemptionLocations as any)?.partners || [])].slice(0, 3).map((location: any) => (
                <div key={location.id} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{location.name}</div>
                    <div className="text-sm text-gray-600">{location.distance} • {location.hours}</div>
                  </div>
                  <Button 
                    size="sm"
                    className={location.type === 'well' ? "bg-green-600 hover:bg-green-700 text-white" : "bg-facebook-blue hover:bg-facebook-light-blue text-white"}
                    data-testid={`button-redeem-${location.id}`}
                  >
                    {location.type === 'well' ? 'Direct' : 'Redeem'}
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-4">
                Loading redemption locations...
              </div>
            )}
          </div>
          
          <Button 
            variant="outline" 
            className="w-full mt-4 border-gray-300 text-gray-700 hover:bg-gray-50"
            data-testid="button-view-map"
          >
            <i className="fas fa-map mr-2"></i>
            View Full Map
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
