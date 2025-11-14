import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Building, DollarSign, TrendingUp, Wallet, Droplet, MapPin, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import NavigationHeader from '@/components/navigation-header';

export default function TreasuryPage() {
  const { data: treasuryBalance, isLoading: balanceLoading } = useQuery({
    queryKey: ['/api/treasury/balance'],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['/api/treasury/transactions'],
  });

  const { data: acquisitions, isLoading: acquisitionsLoading } = useQuery({
    queryKey: ['/api/treasury/acquisitions'],
  });

  const balance = treasuryBalance?.currentBalance || 0;
  const target = treasuryBalance?.nextAcquisitionTarget || 500000;
  const progressPercent = (balance / target) * 100;

  return (
    <>
      <NavigationHeader />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-slate-900">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Building className="w-10 h-10" />
            <h1 className="text-4xl md:text-5xl font-bold">Treasury Fund</h1>
          </div>
          <p className="text-xl text-blue-100 max-w-3xl mb-8">
            Transparent tracking of G69's treasury fund dedicated to acquiring additional wells. 90% of all platform revenue flows here to expand the water network.
          </p>
          
          {/* Balance Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20" data-testid="card-current-balance">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Current Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-white" data-testid="text-balance">
                  ${balanceLoading ? '...' : balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-sm text-blue-100 mt-2">Available for acquisitions</p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20" data-testid="card-total-deposits">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Total Deposits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-white" data-testid="text-total-deposits">
                  ${balanceLoading ? '...' : (treasuryBalance?.totalDeposits || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-sm text-blue-100 mt-2">Lifetime revenue allocation</p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20" data-testid="card-wallet-address">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  Treasury Wallet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-mono text-white break-all" data-testid="text-wallet-address">
                  {balanceLoading ? '...' : treasuryBalance?.walletAddress}
                </p>
                <p className="text-sm text-blue-100 mt-2">Solana Testnet</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Revenue Allocation Section */}
      <section className="py-12 px-6 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Revenue Allocation</h2>
          <Card data-testid="card-revenue-split">
            <CardHeader>
              <CardTitle>90/10 Split Model</CardTitle>
              <CardDescription>
                Transparent revenue allocation from all token purchases
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-blue-600 dark:text-blue-400">Treasury Fund (90%)</span>
                    <span className="font-bold">Well Acquisitions</span>
                  </div>
                  <Progress value={90} className="h-4 bg-blue-100" data-testid="progress-treasury" />
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-slate-600 dark:text-slate-400">Operating (10%)</span>
                    <span className="font-bold">Platform Operations</span>
                  </div>
                  <Progress value={10} className="h-4 bg-slate-100" data-testid="progress-operating" />
                </div>

                <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 mt-6">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <strong>How it works:</strong> Every token purchase includes a 4.2% platform fee. 90% of this fee ($) is automatically deposited into the treasury fund to acquire more wells. The remaining 10% covers operating expenses.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Next Acquisition Progress */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Next Acquisition Target</h2>
          <Card data-testid="card-acquisition-progress">
            <CardHeader>
              <CardTitle>{treasuryBalance?.nextAcquisitionName || 'Mountain Spring Well'}</CardTitle>
              <CardDescription>
                Target: ${target.toLocaleString()} for well acquisition
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium" data-testid="text-progress-amount">
                      ${balance.toLocaleString()} / ${target.toLocaleString()}
                    </span>
                    <span className="font-bold text-blue-600" data-testid="text-progress-percent">
                      {progressPercent.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={progressPercent} className="h-6" data-testid="progress-acquisition" />
                </div>
                
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Remaining: ${(target - balance).toLocaleString()} needed to reach acquisition target
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Well Acquisitions */}
      <section className="py-12 px-6 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Well Acquisitions</h2>
          
          {acquisitionsLoading ? (
            <p className="text-slate-600">Loading acquisitions...</p>
          ) : acquisitions && acquisitions.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {acquisitions.map((acquisition: any) => (
                <Card key={acquisition.id} data-testid={`card-acquisition-${acquisition.id}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Droplet className="w-5 h-5 text-blue-600" />
                      {acquisition.wellName}
                    </CardTitle>
                    <CardDescription>{acquisition.wellLocation}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Purchase Price</span>
                      <span className="font-bold" data-testid={`text-price-${acquisition.id}`}>
                        ${parseFloat(acquisition.purchasePrice).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Flow Rate</span>
                      <span className="font-medium">{acquisition.flowRateGpm} GPM</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(acquisition.acquisitionDate), 'MMM d, yyyy')}
                    </div>
                    {acquisition.description && (
                      <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 pt-2 border-t">
                        {acquisition.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Building className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400">
                  No wells acquired yet. The treasury is growing to fund the first acquisition.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* Transaction History */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Transaction History</h2>
          <Card data-testid="card-transaction-history">
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>All treasury deposits and withdrawals</CardDescription>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <p className="text-slate-600">Loading transactions...</p>
              ) : transactions && transactions.length > 0 ? (
                <div className="space-y-3">
                  {transactions.map((tx: any, index: number) => (
                    <div key={tx.id}>
                      {index > 0 && <Separator className="my-3" />}
                      <div className="flex items-start justify-between" data-testid={`transaction-${tx.id}`}>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {tx.transactionType === 'deposit' ? (
                              <TrendingUp className="w-4 h-4 text-green-600" />
                            ) : (
                              <Building className="w-4 h-4 text-red-600" />
                            )}
                            <span className="font-medium capitalize">{tx.transactionType}</span>
                            <span className="text-sm text-slate-500">
                              {format(new Date(tx.createdAt), 'MMM d, yyyy HH:mm')}
                            </span>
                          </div>
                          {tx.description && (
                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 ml-6">
                              {tx.description}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${tx.transactionType === 'deposit' ? 'text-green-600' : 'text-red-600'}`} data-testid={`amount-${tx.id}`}>
                            {tx.transactionType === 'deposit' ? '+' : '-'}${parseFloat(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </p>
                          <p className="text-sm text-slate-500">
                            Balance: ${parseFloat(tx.balanceAfter).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600 dark:text-slate-400 text-center py-8">
                  No transactions yet. Treasury deposits will appear here as tokens are purchased.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
    </>
  );
}
