import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import NavigationHeader from "@/components/navigation-header";
import { TrendingUp, TrendingDown, Calendar, MapPin, CreditCard, Package } from "lucide-react";
import { format } from "date-fns";

interface MintEvent {
  id: string;
  type: 'mint';
  amount: number;
  price: string;
  platformFee: string;
  paymentMethod: string;
  timestamp: Date | null;
  blockchainTxId: string | null;
}

interface BurnEvent {
  id: string;
  type: 'burn';
  amount: number;
  location: string;
  pickupCode: string | null;
  gallons: number;
  status: string;
  timestamp: Date | null;
}

type TimelineEvent = MintEvent | BurnEvent;

interface HistoryResponse {
  timeline: TimelineEvent[];
  summary: {
    totalMinted: number;
    totalBurned: number;
    currentBalance: number;
    purchaseCount: number;
    redemptionCount: number;
  };
}

type FilterType = 'all' | 'mints' | 'burns';

export default function TokenHistory() {
  const [filter, setFilter] = useState<FilterType>('all');

  const { data, isLoading, error } = useQuery<HistoryResponse>({
    queryKey: ['/api/tokens/history'],
  });

  const filteredTimeline = data?.timeline.filter(event => {
    if (filter === 'all') return true;
    if (filter === 'mints') return event.type === 'mint';
    if (filter === 'burns') return event.type === 'burn';
    return true;
  }) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <NavigationHeader />
        <div className="container mx-auto py-8 px-4">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading transaction history...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <NavigationHeader />
        <div className="container mx-auto py-8 px-4">
          <div className="flex items-center justify-center min-h-[400px]">
            <Card className="max-w-md border-red-200 bg-red-50">
              <CardContent className="pt-6">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-red-900 mb-2">Failed to Load History</h2>
                  <p className="text-red-700">
                    {(error as Error)?.message || 'An error occurred while loading your transaction history.'}
                  </p>
                  <Button
                    onClick={() => window.location.reload()}
                    className="mt-4"
                    data-testid="button-retry"
                  >
                    Retry
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <NavigationHeader />
      <div className="container mx-auto py-8 px-4" data-testid="page-token-history">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Token Transaction History</h1>
            <p className="text-gray-600">
              Complete audit trail of all token mints (purchases) and burns (redemptions)
            </p>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-green-50 to-white border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  Total Minted
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-700" data-testid="stat-total-minted">
                  {data?.summary?.totalMinted?.toLocaleString() || 0}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {data?.summary?.purchaseCount || 0} purchase{data?.summary?.purchaseCount !== 1 ? 's' : ''}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-50 to-white border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-red-600" />
                  Total Burned
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700" data-testid="stat-total-burned">
                  {data?.summary?.totalBurned?.toLocaleString() || 0}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {data?.summary?.redemptionCount || 0} redemption{data?.summary?.redemptionCount !== 1 ? 's' : ''}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Package className="h-4 w-4 text-blue-600" />
                  Current Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-700" data-testid="stat-current-balance">
                  {data?.summary?.currentBalance?.toLocaleString() || 0}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {((data?.summary?.currentBalance || 0) / 128).toFixed(2)} gallons
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2 mb-6">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              data-testid="filter-all"
            >
              All Transactions
            </Button>
            <Button
              variant={filter === 'mints' ? 'default' : 'outline'}
              onClick={() => setFilter('mints')}
              data-testid="filter-mints"
              className={filter === 'mints' ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              Mints Only
            </Button>
            <Button
              variant={filter === 'burns' ? 'default' : 'outline'}
              onClick={() => setFilter('burns')}
              data-testid="filter-burns"
              className={filter === 'burns' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              Burns Only
            </Button>
          </div>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Transaction Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredTimeline.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No transactions found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTimeline.map((event) => (
                    <div
                      key={`${event.type}-${event.id}`}
                      className={`border rounded-lg p-4 ${
                        event.type === 'mint'
                          ? 'border-green-200 bg-green-50'
                          : 'border-red-200 bg-red-50'
                      }`}
                      data-testid={`transaction-${event.type}-${event.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {/* Event Type Badge */}
                          <div className="flex items-center gap-2 mb-2">
                            {event.type === 'mint' ? (
                              <>
                                <TrendingUp className="h-5 w-5 text-green-600" />
                                <Badge className="bg-green-600" data-testid={`badge-mint-${event.id}`}>
                                  MINT (Purchase)
                                </Badge>
                              </>
                            ) : (
                              <>
                                <TrendingDown className="h-5 w-5 text-red-600" />
                                <Badge className="bg-red-600" data-testid={`badge-burn-${event.id}`}>
                                  BURN (Redemption)
                                </Badge>
                              </>
                            )}
                          </div>

                          {/* Event Details */}
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Package className="h-4 w-4 text-gray-500" />
                              <span className="font-semibold">{event.amount.toLocaleString()} tokens</span>
                              <span className="text-gray-500">
                                ({(event.amount / 128).toFixed(2)} gallons)
                              </span>
                            </div>

                            {event.type === 'mint' && (
                              <>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <CreditCard className="h-4 w-4" />
                                  <span>Payment: {event.paymentMethod}</span>
                                  {event.price && (
                                    <span className="ml-2">
                                      Price: ${parseFloat(event.price).toFixed(6)}/token
                                    </span>
                                  )}
                                </div>
                                {event.platformFee && (
                                  <div className="text-xs text-gray-500">
                                    Platform fee: ${parseFloat(event.platformFee).toFixed(2)}
                                  </div>
                                )}
                              </>
                            )}

                            {event.type === 'burn' && (
                              <>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <MapPin className="h-4 w-4" />
                                  <span>{event.location}</span>
                                </div>
                                {event.pickupCode && (
                                  <div className="text-sm">
                                    <span className="text-gray-600">Pickup Code: </span>
                                    <span className="font-mono font-semibold">{event.pickupCode}</span>
                                  </div>
                                )}
                                <div>
                                  <Badge
                                    variant={
                                      event.status === 'fulfilled'
                                        ? 'default'
                                        : event.status === 'cancelled'
                                        ? 'destructive'
                                        : 'outline'
                                    }
                                  >
                                    {event.status}
                                  </Badge>
                                </div>
                              </>
                            )}

                            {event.timestamp && (
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Calendar className="h-3 w-3" />
                                <span>{format(new Date(event.timestamp), 'PPpp')}</span>
                              </div>
                            )}

                            {event.type === 'mint' && event.blockchainTxId && (
                              <div className="text-xs text-gray-400 font-mono truncate">
                                Tx: {event.blockchainTxId}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Footer Note */}
          <Card className="mt-6 bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-blue-900 mb-2">About Token Mechanics</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• <strong>Mints:</strong> Tokens created when you purchase (increases total supply)</li>
                <li>• <strong>Burns:</strong> Tokens destroyed when you redeem water (decreases total supply)</li>
                <li>• <strong>Balance:</strong> Total Minted - Total Burned = Your current spendable balance</li>
                <li>• This deflationary model makes tokens more scarce as redemptions increase</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
