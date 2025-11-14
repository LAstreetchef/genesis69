import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Clock, CheckCircle, XCircle, Calendar } from "lucide-react";
import { format } from "date-fns";
import type { RedemptionPayout } from "@shared/schema";

export default function RedemptionPayoutsPage() {
  const { data: payouts, isLoading } = useQuery<RedemptionPayout[]>({
    queryKey: ['/api/redemption-payouts/user'],
  });

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "Pending", variant: "outline" },
      queued: { label: "Queued", variant: "secondary" },
      processing: { label: "Processing", variant: "secondary" },
      completed: { label: "Completed", variant: "default" },
      failed: { label: "Failed", variant: "destructive" },
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'processing':
      case 'queued':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <Calendar className="h-5 w-5 text-blue-600" />;
    }
  };

  const totalPending = payouts?.filter(p => p.paymentStatus === 'pending' || p.paymentStatus === 'queued').reduce((sum, p) => sum + Number(p.usdPayoutAmount), 0) || 0;
  const totalCompleted = payouts?.filter(p => p.paymentStatus === 'completed').reduce((sum, p) => sum + Number(p.usdPayoutAmount), 0) || 0;

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading payouts...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4" data-testid="page-redemption-payouts">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Redemption Payouts</h1>
        <p className="text-gray-600 mb-8">
          Track USD payments for water redemptions at your well. Settlement occurs T+1 (next business day).
        </p>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending Payouts</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-pending-total">
                  ${totalPending.toFixed(2)}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-full">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Completed</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-completed-total">
                  ${totalCompleted.toFixed(2)}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Payouts</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-all-payouts-count">
                  {payouts?.length || 0}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Payouts List */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Payment History</h2>
          
          {!payouts || payouts.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No redemption payouts yet</p>
              <p className="text-sm text-gray-500 mt-2">
                Payouts are created when users redeem tokens for water at your well
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {payouts.map((payout) => (
                <div
                  key={payout.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  data-testid={`payout-${payout.id}`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    {getStatusIcon(payout.paymentStatus)}
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-medium text-gray-900">
                          {payout.tokensRedeemed.toLocaleString()} tokens redeemed
                        </p>
                        {getStatusBadge(payout.paymentStatus)}
                      </div>
                      <p className="text-sm text-gray-600">
                        Reference Price: ${Number(payout.referencePrice).toFixed(6)} (15-min TWAP) • 
                        Settlement: {payout.settlementDate ? format(new Date(payout.settlementDate), 'MMM d, yyyy') : 'TBD'}
                      </p>
                      {payout.completedDate && (
                        <p className="text-sm text-green-600 mt-1">
                          Completed: {format(new Date(payout.completedDate), 'MMM d, yyyy h:mm a')}
                        </p>
                      )}
                      {payout.failureReason && (
                        <p className="text-sm text-red-600 mt-1">
                          Error: {payout.failureReason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900" data-testid={`amount-${payout.id}`}>
                      ${Number(payout.usdPayoutAmount).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">
                      97% of ${Number(payout.wellOwnerAmount).toFixed(4)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Info Section */}
        <Card className="p-6 mt-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-gray-900 mb-3">How Redemption Payouts Work</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• <strong>97% Payout:</strong> You receive 97% of the redemption value (3% platform fee)</li>
            <li>• <strong>15-min TWAP Pricing:</strong> Payouts use time-weighted average price from last 15 minutes</li>
            <li>• <strong>T+1 Settlement:</strong> USD transfers occur next business day after redemption</li>
            <li>• <strong>USD Bank Transfer:</strong> Payments sent via bank transfer or Stripe payout</li>
            <li>• <strong>USDC Reserve:</strong> Platform maintains stablecoin reserve, converts to USD for payout</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
