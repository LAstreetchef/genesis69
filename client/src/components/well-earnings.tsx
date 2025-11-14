import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface WellEarningsProps {
  wellId: string;
}

export default function WellEarnings({ wellId }: WellEarningsProps) {
  const { toast } = useToast();
  const [showEarningsDialog, setShowEarningsDialog] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");

  // Fetch total earnings
  const { data: totalData } = useQuery({
    queryKey: ['/api/wells', wellId, 'total-earnings'],
    enabled: !!wellId,
  });

  // Fetch earnings history
  const { data: earnings } = useQuery({
    queryKey: ['/api/wells', wellId, 'earnings'],
    enabled: showEarningsDialog && !!wellId,
  });

  // Fetch withdrawal history
  const { data: withdrawals } = useQuery({
    queryKey: ['/api/wells', wellId, 'withdrawals'],
    enabled: showEarningsDialog && !!wellId,
  });

  // Request withdrawal mutation
  const requestWithdrawalMutation = useMutation({
    mutationFn: async (amount: number) => {
      return await apiRequest('POST', `/api/wells/${wellId}/request-withdrawal`, { amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wells', wellId, 'withdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wells', wellId, 'total-earnings'] });
      toast({
        title: "Withdrawal requested",
        description: "Your withdrawal request has been submitted for processing.",
      });
      setWithdrawalAmount("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to request withdrawal",
        variant: "destructive",
      });
    },
  });

  const totalEarnings = parseFloat((totalData as any)?.total || "0");
  const totalWithdrawn = ((withdrawals as any[]) || [])
    .filter((w: any) => w.status === 'completed' || w.status === 'pending' || w.status === 'processing')
    .reduce((sum: number, w: any) => sum + parseFloat(w.amount), 0);
  const availableBalance = totalEarnings - totalWithdrawn;

  const handleWithdrawalRequest = () => {
    const amount = parseFloat(withdrawalAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid withdrawal amount",
        variant: "destructive",
      });
      return;
    }
    if (amount > availableBalance) {
      toast({
        title: "Insufficient balance",
        description: `Available balance: $${availableBalance.toFixed(2)}`,
        variant: "destructive",
      });
      return;
    }
    requestWithdrawalMutation.mutate(amount);
  };

  return (
    <>
      <button 
        onClick={() => setShowEarningsDialog(true)}
        className="text-center cursor-pointer hover:bg-green-100 p-2 rounded transition-colors"
        data-testid={`button-earnings-${wellId}`}
      >
        <div className="text-2xl font-bold text-green-600">
          ${totalEarnings.toFixed(2)}
        </div>
        <div className="text-xs text-gray-600">Total Earnings</div>
      </button>

      <Dialog open={showEarningsDialog} onOpenChange={setShowEarningsDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Well Earnings</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Balance Summary */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-600">${totalEarnings.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Total Earned</div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">${totalWithdrawn.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Total Withdrawn</div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">${availableBalance.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Available</div>
              </div>
            </div>

            {/* Request Withdrawal */}
            <div className="border rounded-lg p-4">
              <h3 className="font-bold text-lg mb-4">Request Withdrawal</h3>
              <div className="flex gap-3">
                <div className="flex-1">
                  <Label htmlFor="withdrawal-amount">Amount ($)</Label>
                  <Input
                    id="withdrawal-amount"
                    type="number"
                    step="0.01"
                    value={withdrawalAmount}
                    onChange={(e) => setWithdrawalAmount(e.target.value)}
                    placeholder="Enter amount"
                    data-testid="input-withdrawal-amount"
                  />
                </div>
                <div className="flex items-end">
                  <Button 
                    onClick={handleWithdrawalRequest}
                    disabled={requestWithdrawalMutation.isPending}
                    data-testid="button-request-withdrawal"
                  >
                    {requestWithdrawalMutation.isPending ? "Requesting..." : "Request"}
                  </Button>
                </div>
              </div>
            </div>

            {/* Earnings History */}
            <div>
              <h3 className="font-bold text-lg mb-3">Earnings History</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Date</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Amount</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Share %</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Redemptions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {earnings && (earnings as any[]).length > 0 ? (
                      (earnings as any[]).map((earning: any) => (
                        <tr key={earning.id} data-testid={`row-earning-${earning.id}`}>
                          <td className="px-4 py-2 text-sm">{new Date(earning.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-2 text-sm font-medium text-green-600">${parseFloat(earning.amount).toFixed(2)}</td>
                          <td className="px-4 py-2 text-sm">{earning.sharePercentage}%</td>
                          <td className="px-4 py-2 text-sm">{earning.redemptionCount}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                          No earnings yet. Earnings are generated when tokens are purchased.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Withdrawal History */}
            <div>
              <h3 className="font-bold text-lg mb-3">Withdrawal History</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Date</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Amount</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {withdrawals && (withdrawals as any[]).length > 0 ? (
                      (withdrawals as any[]).map((withdrawal: any) => (
                        <tr key={withdrawal.id} data-testid={`row-withdrawal-${withdrawal.id}`}>
                          <td className="px-4 py-2 text-sm">{new Date(withdrawal.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-2 text-sm font-medium">${parseFloat(withdrawal.amount).toFixed(2)}</td>
                          <td className="px-4 py-2 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              withdrawal.status === 'completed' ? 'bg-green-100 text-green-700' :
                              withdrawal.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              withdrawal.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {withdrawal.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                          No withdrawal requests yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
