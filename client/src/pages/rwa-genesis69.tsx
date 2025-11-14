import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Droplet, BarChart3, Coins, ArrowUpDown, Lock, Zap, Target, DollarSign, AlertTriangle, FlaskConical, TrendingDown, Book, AlertCircle } from "lucide-react";

export default function RWAGenesis69() {
  const { data: priceData, isLoading: isPriceLoading } = useQuery<{ price: number }>({
    queryKey: ['/api/tokens/price'],
  });

  const { data: statsData, isLoading: isStatsLoading } = useQuery<{
    totalWells: number;
    tokenHolders: number;
    dailyRedemptions: number;
    totalNetworkGpm: number;
    currentPrice: number;
  }>({
    queryKey: ['/api/network/stats'],
  });

  const currentPrice = statsData?.currentPrice ?? priceData?.price ?? 0.00249;
  const totalWells = statsData?.totalWells ?? 1;
  const tokenHolders = statsData?.tokenHolders ?? 1;
  const networkCapacityGpm = statsData?.totalNetworkGpm ?? 15;
  
  const isLoading = isPriceLoading || isStatsLoading;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900 to-gray-900">
      {/* Navigation */}
      <header className="bg-black/50 backdrop-blur-lg border-b border-purple-500/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Droplet className="w-8 h-8 text-cyan-400" />
            <div>
              <h1 className="text-xl font-bold text-white">Genesis 6:9</h1>
              <p className="text-xs text-cyan-400 font-mono">$G69</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => window.location.href = '/'}
              variant="outline"
              className="bg-transparent border-purple-500/50 text-purple-300 hover:bg-purple-500/20"
              data-testid="button-home"
            >
              Trade Now
            </Button>
            <Button 
              onClick={() => window.location.href = '/auth'}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
              data-testid="button-signup"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM4YjVjZjYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2djhoOHYtOGgtOHptLTIgMGgtOHY4aDh2LTh6bTE4IDB2OGg4di04aC04em0tMiAwaDh2LThoLTh2OHptLTE4LTJ2LThoOHY4aC04em0yLThoOHY4aC04di04em0xOCAwdjhoOHYtOGgtOHptLTIgMGgtOHY4aDh2LTh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-10"></div>
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="inline-block mb-6">
            <span className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white text-sm font-bold px-4 py-2 rounded-full">
              RWA • DeFi • Yield
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 mb-6">
            Trade Water<br/>as an Asset Class
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
            Genesis 6:9 tokenizes verified private wells into liquid, tradeable RWA positions. 
            Each G69 token represents 1 oz of redeemable water with dual utility: <span className="text-cyan-400 font-semibold">trade on-chain</span> or <span className="text-purple-400 font-semibold">redeem for physical water</span>.
          </p>

          {/* Live Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12">
            <Card className="bg-black/40 border-purple-500/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="text-cyan-400 text-sm font-mono mb-2">Current Price</div>
                <div className="text-3xl font-bold text-white">
                  {isLoading ? (
                    <span className="text-gray-500 animate-pulse">Loading...</span>
                  ) : (
                    `$${currentPrice.toFixed(6)}`
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-black/40 border-purple-500/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="text-purple-400 text-sm font-mono mb-2">Network Capacity</div>
                <div className="text-3xl font-bold text-white">
                  {isLoading ? (
                    <span className="text-gray-500 animate-pulse">Loading...</span>
                  ) : (
                    `${networkCapacityGpm} GPM`
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-black/40 border-purple-500/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="text-pink-400 text-sm font-mono mb-2">Verified Wells</div>
                <div className="text-3xl font-bold text-white">
                  {isLoading ? (
                    <span className="text-gray-500 animate-pulse">Loading...</span>
                  ) : (
                    totalWells
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-black/40 border-purple-500/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="text-green-400 text-sm font-mono mb-2">Holders</div>
                <div className="text-3xl font-bold text-white">
                  {isLoading ? (
                    <span className="text-gray-500 animate-pulse">Loading...</span>
                  ) : (
                    tokenHolders
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => window.location.href = '/'}
              size="lg"
              className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white text-lg px-10 py-7"
              data-testid="button-buy-tokens-hero"
            >
              <Coins className="w-5 h-5 mr-2" />
              Buy G69 Tokens
            </Button>
            <Button 
              onClick={() => window.location.href = '/whitepaper'}
              size="lg"
              variant="outline"
              className="bg-transparent border-2 border-purple-400/50 text-purple-300 hover:bg-purple-500/10 text-lg px-10 py-7"
              data-testid="button-whitepaper"
            >
              Read Whitepaper
            </Button>
          </div>
        </div>
      </div>

      {/* Genesis Well Showcase */}
      <div className="relative bg-gradient-to-b from-black/60 to-transparent py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-block mb-4">
              <span className="bg-gradient-to-r from-green-500 to-cyan-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                ⭐ Baseline Asset • Operational Infrastructure
              </span>
            </div>
            <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400 mb-4">
              The Genesis Well
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              The first well registered on the G69 platform — a rare <span className="text-cyan-400 font-bold">flowing artesian well</span> owned by our launch customer
            </p>
          </div>

          <Card className="bg-gradient-to-br from-cyan-900/40 via-blue-900/40 to-green-900/40 border-2 border-cyan-500/50 backdrop-blur-sm">
            <CardContent className="p-10">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <div className="flex items-start gap-4 mb-6">
                    <div className="bg-cyan-500 text-white rounded-full w-16 h-16 flex items-center justify-center flex-shrink-0">
                      <Droplet className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold text-white mb-2">Rippling Brook Genesis Well</h3>
                      <p className="text-cyan-300 font-mono text-sm">1920 US Route 3, Colebrook, NH 03576</p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="bg-black/60 p-4 rounded-lg border border-cyan-500/30">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400 text-sm">Well Type</span>
                        <span className="text-cyan-400 font-bold">Flowing Artesian</span>
                      </div>
                      <p className="text-xs text-gray-400">
                        Exceptionally rare - water flows naturally under pressure without pumping. Premium quality asset.
                      </p>
                    </div>

                    <div className="bg-black/60 p-4 rounded-lg border border-green-500/30">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">Flow Rate</span>
                        <span className="text-green-400 font-bold text-xl">15 GPM</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Gallons per minute - continuous natural flow capacity
                      </p>
                    </div>

                    <div className="bg-black/60 p-4 rounded-lg border border-purple-500/30">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">Status</span>
                        <span className="text-green-400 font-bold">✓ Verified & Operational</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Community-verified through token holder voting
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="bg-gradient-to-br from-green-900/60 to-cyan-900/60 p-6 rounded-lg border border-green-500/30 mb-6">
                    <h4 className="text-white font-bold text-lg mb-4">Why This Matters</h4>
                    <ul className="space-y-3 text-sm text-gray-300">
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full mt-1.5 flex-shrink-0"></div>
                        <span><strong className="text-cyan-400">Real Infrastructure:</strong> This is not hypothetical - the Genesis Well is operational today with verifiable 15 GPM natural flow.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                        <span><strong className="text-green-400">Flowing Artesian Rarity:</strong> Unlike standard drilled wells requiring pumps, flowing artesian wells are geologically rare and represent premium water assets.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-purple-400 rounded-full mt-1.5 flex-shrink-0"></div>
                        <span><strong className="text-purple-400">First Customer Asset:</strong> Registered by our launch customer (well owner in Colebrook, NH) - all future wells are benchmarked against this verified asset.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                        <span><strong className="text-blue-400">Redemption Ready:</strong> Token holders can redeem G69 for physical water at this location today.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-cyan-900/40 p-4 rounded-lg border border-cyan-500/30">
                    <p className="text-xs text-cyan-200">
                      <strong className="text-cyan-400">🏔️ Geographic Context:</strong> Located in New Hampshire's North Country, the Genesis Well taps into pristine groundwater aquifers far from industrial pollution. The region's low population density and protected watersheds ensure exceptional natural water quality.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 bg-gradient-to-r from-orange-900/40 to-yellow-900/40 p-6 rounded-lg border-2 border-yellow-500/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-yellow-500/20 p-2 rounded-lg">
                    <AlertCircle className="w-6 h-6 text-yellow-400" />
                  </div>
                  <h4 className="text-white font-bold text-lg">Platform vs. Customer Asset Distinction</h4>
                </div>
                <p className="text-gray-200 text-sm leading-relaxed">
                  <strong className="text-yellow-400">Genesis6:9 (G69) is a tokenization platform.</strong> The Rippling Brook Genesis Well 
                  is <strong className="text-yellow-400">owned and operated by our first customer</strong> (well owner) in Colebrook, NH. 
                  G69 does not own or operate any water infrastructure — we provide the blockchain technology that enables well owners 
                  to tokenize their water rights and participate in the decentralized marketplace.
                </p>
              </div>

              <div className="mt-4 bg-gradient-to-r from-green-900/40 to-cyan-900/40 p-6 rounded-lg border border-cyan-500/30">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="w-6 h-6 text-yellow-400" />
                  <h4 className="text-white font-bold">This Separates G69 from Speculation Tokens</h4>
                </div>
                <p className="text-gray-300 text-sm">
                  Unlike purely speculative crypto tokens with no underlying assets, every G69 token is backed by verified water infrastructure. This customer's well provides <strong className="text-cyan-400">real, measurable, operational capacity</strong> - 15 gallons per minute of naturally flowing artesian water. This is tangible RWA infrastructure, not vaporware.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        
        {/* Token Mechanics */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Deflationary Token Mechanics</h2>
            <p className="text-xl text-gray-400">Supply-side dynamics drive long-term value appreciation</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-black/40 border-green-500/30 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-green-500/20 p-3 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-green-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Mint Events</h3>
                </div>
                <p className="text-gray-300 mb-4">
                  Every token purchase increases circulating supply. Dynamic pricing algorithm adjusts based on network growth, redemption activity, and holder count.
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <Zap className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Base price: $0.00249 per token (~36% savings vs retail water through prepayment)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Zap className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Network multiplier: Up to 35% boost</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Zap className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Redemption multiplier: Up to 40% boost</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-black/40 border-red-500/30 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-red-500/20 p-3 rounded-lg">
                    <Target className="w-6 h-6 text-red-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Burn Events</h3>
                </div>
                <p className="text-gray-300 mb-4">
                  Redemptions permanently remove tokens from circulation. Each physical water redemption burns tokens, creating deflationary pressure and scarcity.
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <Zap className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <span>1 token = 1 oz physical water</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Zap className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <span>Burned tokens never re-enter supply</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Zap className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <span>Transparent on-chain audit trail</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Dual Utility */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Dual Utility = Arbitrage Alpha</h2>
            <p className="text-xl text-gray-400">Sophisticated traders exploit the trade vs. redeem spread</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-black/40 border-purple-500/30 backdrop-blur-sm hover:border-purple-400/50 transition-all">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-purple-500/20 p-3 rounded-lg">
                    <ArrowUpDown className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Trading Path</h3>
                </div>
                <p className="text-gray-300 mb-6">
                  Hold G69 for speculative appreciation as network effects compound. Buy low, sell high on secondary markets.
                </p>
                <div className="bg-black/60 p-4 rounded-lg border border-purple-500/30">
                  <div className="text-sm text-gray-300 mb-2">Yield Drivers:</div>
                  <ul className="space-y-1 text-purple-300 text-sm font-mono">
                    <li>• Network growth (more verified wells)</li>
                    <li>• Redemption activity (deflationary burns)</li>
                    <li>• Increasing holder base (anti-Sybil √ function)</li>
                    <li>• DEX arbitrage opportunities</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/40 border-cyan-500/30 backdrop-blur-sm hover:border-cyan-400/50 transition-all">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-cyan-500/20 p-3 rounded-lg">
                    <Droplet className="w-6 h-6 text-cyan-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Redemption Path</h3>
                </div>
                <p className="text-gray-300 mb-6">
                  Redeem G69 for physical water at verified well locations. Execute when redemption value exceeds market price.
                </p>
                <div className="bg-black/60 p-4 rounded-lg border border-cyan-500/30">
                  <div className="text-sm text-gray-300 mb-2">Arbitrage Mechanics:</div>
                  <ul className="space-y-1 text-cyan-300 text-sm font-mono">
                    <li>• Redemption uses 15-min TWAP pricing</li>
                    <li>• Well owners receive 97% of redemption value</li>
                    <li>• Tokens permanently burned (deflationary)</li>
                    <li>• T+1 settlement to well owners via bank</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Redemption Economics */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Redemption Economics</h2>
            <p className="text-xl text-gray-400">97% revenue share for well owners, automated USD settlements</p>
          </div>

          <Card className="bg-black/40 border-green-500/30 backdrop-blur-sm mb-8">
            <CardContent className="p-10">
              <div className="flex items-start gap-4 mb-6">
                <DollarSign className="w-10 h-10 text-green-400 flex-shrink-0" />
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">97/3 Revenue Split</h3>
                  <p className="text-gray-300">
                    When tokens are redeemed for physical water, well owners receive <span className="text-green-400 font-bold">97% of the redemption value</span>, 
                    while the platform retains 3% for operations. This ensures well owners capture maximum value from network participation.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="bg-black/60 p-6 rounded-lg border border-blue-500/30">
                  <div className="text-blue-400 font-mono text-sm mb-2">15-Min TWAP Pricing</div>
                  <div className="text-2xl font-bold text-white mb-3">Fair Value</div>
                  <p className="text-gray-400 text-sm">
                    Redemption value calculated using 15-minute Time-Weighted Average Price from price history. Prevents manipulation.
                  </p>
                </div>

                <div className="bg-black/60 p-6 rounded-lg border border-purple-500/30">
                  <div className="text-purple-400 font-mono text-sm mb-2">T+1 Settlement</div>
                  <div className="text-2xl font-bold text-white mb-3">Next Day</div>
                  <p className="text-gray-400 text-sm">
                    Payouts processed next business day via bank transfer. Well owners track pending/completed payouts on dedicated dashboard.
                  </p>
                </div>

                <div className="bg-black/60 p-6 rounded-lg border border-indigo-500/30">
                  <div className="text-indigo-400 font-mono text-sm mb-2">USDC Reserve Pool</div>
                  <div className="text-2xl font-bold text-white mb-3">30-Day Buffer</div>
                  <p className="text-gray-400 text-sm">
                    Platform maintains ≥30 days rolling average redemptions (110% buffer) to ensure USD settlement obligations.
                  </p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 p-6 rounded-lg border border-green-500/30">
                <div className="font-mono text-sm text-green-400 mb-3">Payout Formula:</div>
                <div className="font-mono text-lg text-white mb-4">
                  Well Owner Payout = (Tokens Redeemed × 15-min TWAP Price) × 0.97
                </div>
                <div className="text-sm text-gray-300">
                  <strong className="text-green-400">Example:</strong> 1,280 tokens at $0.005 TWAP = $6.40 total → 
                  Well owner receives <strong className="text-white">$6.21 USD</strong> (97%), Platform retains $0.19 (3%)
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Market Dynamics */}
        <section>
          <Card className="bg-gradient-to-br from-gray-900/90 to-purple-900/50 border-purple-500/30 backdrop-blur-sm">
            <CardContent className="p-10">
              <div className="text-center mb-8">
                <BarChart3 className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-white mb-3">Dynamic Pricing Algorithm</h2>
                <p className="text-gray-400">Hardened logarithmic model with anti-Sybil protection</p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-black/40 p-6 rounded-lg border border-purple-500/20">
                  <div className="text-purple-400 font-mono text-sm mb-2">Network Multiplier</div>
                  <div className="text-2xl font-bold text-white mb-3">up to +35%</div>
                  <p className="text-gray-400 text-sm">
                    min(1 + log(wells) × 0.015, 1.35)<br/>
                    <span className="text-purple-300">More wells = higher floor price</span>
                  </p>
                </div>

                <div className="bg-black/40 p-6 rounded-lg border border-cyan-500/20">
                  <div className="text-cyan-400 font-mono text-sm mb-2">Redemption Multiplier</div>
                  <div className="text-2xl font-bold text-white mb-3">up to +40%</div>
                  <p className="text-gray-400 text-sm">
                    24h TWMA (decay=0.9)<br/>
                    <span className="text-cyan-300">Flash manipulation resistant</span>
                  </p>
                </div>

                <div className="bg-black/40 p-6 rounded-lg border border-pink-500/20">
                  <div className="text-pink-400 font-mono text-sm mb-2">Holder Multiplier</div>
                  <div className="text-2xl font-bold text-white mb-3">up to +25%</div>
                  <p className="text-gray-400 text-sm">
                    √(holders) × 0.005<br/>
                    <span className="text-pink-300">Anti-Sybil: sqrt prevents wallet spam</span>
                  </p>
                </div>
              </div>

              <div className="mt-8 p-6 bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-lg border border-purple-400/20">
                <div className="flex items-start gap-3">
                  <Lock className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                  <div>
                    <div className="font-bold text-white mb-2">Circuit Breaker Protection</div>
                    <p className="text-gray-300 text-sm">
                      DEX TWAP vs platform price divergence monitoring. If spread exceeds 3% for 15+ minutes, 
                      throttle triggers with public event logging. Protects against oracle manipulation and flash crashes.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Water Quality Transparency */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Water Quality Transparency</h2>
            <p className="text-xl text-gray-400">Third-party lab testing with EPA/WHO compliance standards</p>
          </div>

          <Card className="bg-black/40 border-cyan-500/30 backdrop-blur-sm mb-8">
            <CardContent className="p-10">
              <div className="flex items-start gap-4 mb-6">
                <FlaskConical className="w-10 h-10 text-cyan-400 flex-shrink-0" />
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">10-Parameter Testing Protocol</h3>
                  <p className="text-gray-300 mb-4">
                    All verified wells undergo rigorous laboratory testing across 10 critical parameters to ensure safe, 
                    high-quality water before redemption. This transparency separates G69 from pure speculation tokens.
                  </p>
                  <div className="bg-yellow-900/30 border-l-4 border-yellow-400 p-3 rounded">
                    <p className="text-yellow-200 text-sm">
                      <strong>Current Status:</strong> UI and database infrastructure fully implemented with simulated lab data. 
                      Third-party laboratory integration activates at mainnet.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="bg-black/60 p-4 rounded-lg border border-cyan-500/20">
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                      <strong className="text-cyan-300">pH Level:</strong> Acidity/alkalinity balance
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                      <strong className="text-cyan-300">Total Hardness:</strong> Mineral content (Ca, Mg)
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                      <strong className="text-cyan-300">Chlorine Level:</strong> Disinfection residual
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                      <strong className="text-cyan-300">TDS:</strong> Total dissolved solids (purity)
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                      <strong className="text-cyan-300">Turbidity:</strong> Water clarity
                    </li>
                  </ul>
                </div>

                <div className="bg-black/60 p-4 rounded-lg border border-pink-500/20">
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <strong className="text-pink-300">Iron Level:</strong> Metal contamination
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <strong className="text-pink-300">Bacteria Count:</strong> Microbiological safety
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <strong className="text-pink-300">Lead Level:</strong> Heavy metal screening
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <strong className="text-pink-300">Arsenic Level:</strong> Toxin detection
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <strong className="text-pink-300">Nitrate Level:</strong> Agricultural runoff
                    </li>
                  </ul>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-green-900/40 p-4 rounded-lg border border-green-500/30">
                  <h4 className="font-bold text-green-400 mb-2 text-sm">EPA/WHO Compliance</h4>
                  <p className="text-gray-300 text-sm">
                    Test results verified against EPA and WHO drinking water standards. 
                    Green compliance badges indicate wells meeting/exceeding safety thresholds.
                  </p>
                </div>

                <div className="bg-purple-900/40 p-4 rounded-lg border border-purple-500/30">
                  <h4 className="font-bold text-purple-400 mb-2 text-sm">Testing Schedules</h4>
                  <p className="text-gray-300 text-sm">
                    Weekly (municipal), monthly (commercial), quarterly (private), or annual (seasonal). 
                    Quality alerts flag contamination or testing delays.
                  </p>
                </div>
              </div>

              <div className="mt-6 bg-gradient-to-r from-cyan-900/40 to-blue-900/40 p-4 rounded-lg border border-cyan-500/30">
                <p className="text-sm text-gray-300">
                  <strong className="text-cyan-400">Full Transparency:</strong> View complete quality history, lab reports, 
                  and test strip photos for any well at <code className="bg-black/40 px-2 py-1 rounded text-cyan-300">/wells/:id</code>. 
                  All test data is public before redemption.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Platform Fees & Revenue Model */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Platform Fees & Revenue Model</h2>
            <p className="text-xl text-gray-400">Transparent fee structure sustaining network operations</p>
          </div>

          <Card className="bg-black/40 border-purple-500/30 backdrop-blur-sm mb-8">
            <CardContent className="p-10">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gradient-to-br from-blue-900/40 to-indigo-900/40 p-6 rounded-lg border border-blue-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <Coins className="w-8 h-8 text-blue-400" />
                    <div>
                      <div className="text-blue-400 font-mono text-sm">Purchase Fee</div>
                      <div className="text-3xl font-bold text-white">4.2%</div>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm mb-3">
                    Platform fee on all token purchases. Added to base price at checkout.
                  </p>
                  <div className="bg-black/40 p-3 rounded font-mono text-xs text-gray-300">
                    Example: $10 purchase<br/>
                    → Base: $10.00<br/>
                    → Fee: +$0.42<br/>
                    → Total: $10.42
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 p-6 rounded-lg border border-green-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <Droplet className="w-8 h-8 text-green-400" />
                    <div>
                      <div className="text-green-400 font-mono text-sm">Redemption Fee</div>
                      <div className="text-3xl font-bold text-white">3%</div>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm mb-3">
                    Platform fee on redemptions. 97% goes to well owners.
                  </p>
                  <div className="bg-black/40 p-3 rounded font-mono text-xs text-gray-300">
                    Example: $6.40 redemption<br/>
                    → Well owner: $6.21 (97%)<br/>
                    → Platform: $0.19 (3%)<br/>
                    → Tokens burned
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/60 p-6 rounded-lg border border-gray-700">
                <h4 className="font-bold text-white mb-4">Revenue Allocation</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Well Acquisition & Onboarding</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{width: '60%'}}></div>
                      </div>
                      <span className="text-blue-400 font-bold font-mono text-sm w-10">60%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Marketing & User Growth</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500" style={{width: '30%'}}></div>
                      </div>
                      <span className="text-purple-400 font-bold font-mono text-sm w-10">30%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Operations & Development</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{width: '10%'}}></div>
                      </div>
                      <span className="text-green-400 font-bold font-mono text-sm w-10">10%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Use Cases & Market Context */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Market Context & Price Discovery</h2>
            <p className="text-xl text-gray-400">Natural price ceilings through real-world water comparisons</p>
          </div>

          <Card className="bg-black/40 border-orange-500/30 backdrop-blur-sm mb-8">
            <CardContent className="p-10">
              <div className="overflow-x-auto mb-6">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-3 px-4 text-gray-400 font-semibold">Water Source</th>
                      <th className="text-right py-3 px-4 text-gray-400 font-semibold">Price per Ounce</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-semibold">Market Role</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    <tr className="border-b border-gray-800">
                      <td className="py-3 px-4 text-gray-300">Colebrook NH Municipal</td>
                      <td className="py-3 px-4 text-right font-mono text-white">$0.00083</td>
                      <td className="py-3 px-4 text-gray-400">Local competitor (treated groundwater)</td>
                    </tr>
                    <tr className="border-b border-gray-800 bg-blue-900/20">
                      <td className="py-3 px-4 text-cyan-400 font-bold">G69 Token (Base)</td>
                      <td className="py-3 px-4 text-right font-mono text-cyan-400 font-bold">$0.00249</td>
                      <td className="py-3 px-4 text-cyan-300">~36% discount vs retail water ($0.0039/oz) through prepayment</td>
                    </tr>
                    <tr className="border-b border-gray-800 bg-green-900/20">
                      <td className="py-3 px-4 text-green-400 font-bold">G69 (Dynamic Range)</td>
                      <td className="py-3 px-4 text-right font-mono text-green-400 font-bold">$0.00249 - $0.025+</td>
                      <td className="py-3 px-4 text-green-300">Market-driven via network effects</td>
                    </tr>
                    <tr className="border-b border-gray-800">
                      <td className="py-3 px-4 text-gray-300">Refill Stations</td>
                      <td className="py-3 px-4 text-right font-mono text-white">~$0.0039</td>
                      <td className="py-3 px-4 text-gray-400">Convenience premium benchmark</td>
                    </tr>
                    <tr className="border-b border-gray-800">
                      <td className="py-3 px-4 text-gray-300">Grocery Bottled Water</td>
                      <td className="py-3 px-4 text-right font-mono text-white">$0.009 - $0.019</td>
                      <td className="py-3 px-4 text-gray-400">Trading target range</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-300">Premium Delivery</td>
                      <td className="py-3 px-4 text-right font-mono text-white">~$0.025</td>
                      <td className="py-3 px-4 text-gray-400">Maximum trading ceiling</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-gradient-to-r from-orange-900/40 to-red-900/40 p-6 rounded-lg border border-orange-500/30">
                <h4 className="font-bold text-orange-400 mb-3">Arbitrage Opportunity Window</h4>
                <p className="text-gray-300 text-sm">
                  G69 starts at $0.00249 base (~36% discount vs retail water at $0.50/gal = $0.0039/oz through prepayment). 
                  As network grows, DEX market pricing responds to supply/demand dynamics. Sophisticated traders can:
                </p>
                <ul className="mt-3 space-y-2 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span><strong className="text-green-400">Buy low, sell high:</strong> Accumulate at base price, trade on DEX when price exceeds grocery water ($0.009-$0.019)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <TrendingDown className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong className="text-cyan-400">Redeem for value:</strong> Buy cheap on DEX, redeem for physical water when redemption value exceeds market price</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <BarChart3 className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                    <span><strong className="text-purple-400">Natural ceiling:</strong> Price unlikely to exceed premium delivery ($0.025) as redemption arbitrage kicks in</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Origin Story */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">The Genesis Story</h2>
            <p className="text-xl text-gray-400">How a drought crisis birthed a blockchain solution</p>
          </div>

          <Card className="bg-gradient-to-br from-orange-900/40 via-yellow-900/40 to-amber-900/40 border-2 border-yellow-500/50 backdrop-blur-sm">
            <CardContent className="p-10">
              <div className="grid md:grid-cols-3 gap-8 mb-8">
                <div className="relative">
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    1
                  </div>
                  <div className="bg-gradient-to-br from-red-900/60 to-orange-900/60 p-6 rounded-lg border border-red-500/30 h-full">
                    <h3 className="text-xl font-bold text-red-400 mb-3 mt-4">The Crisis</h3>
                    <p className="text-gray-300 text-sm mb-3">
                      <strong className="text-red-300">Spring 2025:</strong> New England region enters severe drought. 
                      Colebrook, NH municipal wells run dry. Modern infrastructure fails to meet community water demand.
                    </p>
                    <div className="bg-black/40 p-3 rounded-lg border border-red-500/30">
                      <p className="text-red-200 text-xs italic">
                        "The whole North Country went dry. Wells that had served the town for decades suddenly stopped flowing."
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    2
                  </div>
                  <div className="bg-gradient-to-br from-cyan-900/60 to-blue-900/60 p-6 rounded-lg border border-cyan-500/30 h-full">
                    <h3 className="text-xl font-bold text-cyan-400 mb-3 mt-4">The Ancient Well</h3>
                    <p className="text-gray-300 text-sm mb-3">
                      <strong className="text-cyan-300">An unlikely savior:</strong> A centuries-old flowing artesian well 
                      owned by our first customer on private land continued its 15 GPM natural flow. When modern wells failed, ancient geology prevailed.
                    </p>
                    <div className="bg-black/40 p-3 rounded-lg border border-cyan-500/30">
                      <p className="text-cyan-200 text-xs italic">
                        "This well has been flowing since before the American Revolution. It didn't stop for 2025."
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    3
                  </div>
                  <div className="bg-gradient-to-br from-green-900/60 to-emerald-900/60 p-6 rounded-lg border border-green-500/30 h-full">
                    <h3 className="text-xl font-bold text-green-400 mb-3 mt-4">The Solution</h3>
                    <p className="text-gray-300 text-sm mb-3">
                      <strong className="text-green-300">Genesis6:9 is born:</strong> To help the well owner mobilize this critical water resource 
                      quickly without time-consuming regulatory hurdles, a blockchain-based RWA tokenization platform was created.
                    </p>
                    <div className="bg-black/40 p-3 rounded-lg border border-green-500/30">
                      <p className="text-green-200 text-xs italic">
                        "Traditional water rights brokerage would take months. The community needed water now."
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 p-8 rounded-lg border border-purple-500/30">
                <div className="flex items-start gap-4 mb-4">
                  <Book className="w-10 h-10 text-purple-400 flex-shrink-0" />
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-3">Why "Genesis 6:9"?</h3>
                    <p className="text-gray-300 text-sm mb-4">
                      The name references the biblical story of Noah from <strong className="text-purple-400">Genesis 6:9</strong> - 
                      but with an inverted metaphor that perfectly captures the platform's mission:
                    </p>
                    
                    <div className="grid md:grid-cols-2 gap-6 mb-4">
                      <div className="bg-blue-900/40 p-4 rounded-lg border border-blue-500/30">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                          <h4 className="font-bold text-blue-400">Noah's Flood</h4>
                        </div>
                        <p className="text-gray-300 text-xs">
                          Noah saved humanity from <strong className="text-blue-400">too much water</strong> - 
                          building an ark to survive catastrophic flooding.
                        </p>
                      </div>
                      
                      <div className="bg-amber-900/40 p-4 rounded-lg border border-amber-500/30">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                          <h4 className="font-bold text-amber-400">G69's Drought</h4>
                        </div>
                        <p className="text-gray-300 text-xs">
                          G69 saves communities from <strong className="text-amber-400">too little water</strong> - 
                          tokenizing flowing wells to survive catastrophic drought.
                        </p>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-900/60 to-pink-900/60 p-4 rounded-lg border border-purple-500/30">
                      <p className="text-purple-200 text-sm">
                        <strong className="text-purple-300">The Parallel:</strong> Just as Noah's ark was a controversial, 
                        radical solution to an existential water crisis, G69 is a controversial, radical solution to the opposite 
                        problem. Both required faith in new infrastructure when traditional systems failed. Both preserve life 
                        through water innovation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 bg-gradient-to-r from-yellow-900/40 to-orange-900/40 p-6 rounded-lg border border-yellow-500/30">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="w-6 h-6 text-yellow-400" />
                  <h4 className="text-white font-bold text-lg">This Is Not a Speculative Experiment</h4>
                </div>
                <p className="text-gray-300 text-sm">
                  G69 was not created in a lab or designed as a crypto trading vehicle. It was born from <strong className="text-yellow-400">real crisis, 
                  real infrastructure, and real community need</strong>. The 2025 drought proved that flowing artesian wells provide water security 
                  when conventional systems fail. Genesis6:9 simply makes this customer-owned resilient infrastructure accessible through blockchain technology.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Roadmap */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">From Simulation to Solana Mainnet</h2>
            <p className="text-xl text-gray-400">Multi-phase rollout ensures safety and liquidity</p>
          </div>

          <div className="space-y-6">
            <Card className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 border-green-500/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-green-500 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl">
                    ✓
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Phase 1: Simulation Mode (Current)</h3>
                    <div className="text-green-400 font-mono text-sm">LIVE NOW</div>
                  </div>
                </div>
                <p className="text-gray-300 ml-16">
                  Database-backed token tracking with blockchain-compatible data structures. All features functional without Solana wallet requirement. 
                  Simulated transaction IDs, water quality testing UI, redemption payout tracking system fully implemented.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border-purple-500/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-purple-500/30 text-purple-300 border-2 border-purple-400 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl">
                    2
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Phase 2: Solana Testnet</h3>
                    <div className="text-purple-400 font-mono text-sm">Q1 2026</div>
                  </div>
                </div>
                <p className="text-gray-300 ml-16">
                  Deploy SPL token contract to Solana devnet. Integrate wallet providers (Phantom, Solflare). 
                  Test on-chain mint/burn mechanics, redemption attestations, and TWAP oracle feeds. Public testnet beta for early adopters.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border-cyan-500/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-cyan-500/30 text-cyan-300 border-2 border-cyan-400 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl">
                    3
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Phase 3: Mainnet Launch</h3>
                    <div className="text-cyan-400 font-mono text-sm">Q2 2026</div>
                  </div>
                </div>
                <p className="text-gray-300 ml-16">
                  G69 SPL token goes live on Solana mainnet. DEX listings (Jupiter, Raydium), liquidity mining incentives, 
                  USDC reserve pool activation, real bank settlements for well owner payouts. Third-party lab integration for water quality testing.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Implementation Status */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Current Implementation Status</h2>
            <p className="text-xl text-gray-400">What's live now vs. planned for mainnet deployment</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 border-green-500/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-green-500 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl">
                    ✓
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Live Now (Beta)</h3>
                    <div className="text-green-400 font-mono text-sm">Simulation Mode Active</div>
                  </div>
                </div>
                <ul className="space-y-3 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Email/password authentication</strong> system</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Stripe payment integration</strong> for fiat purchases</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Database-tracked token balances</strong> (PostgreSQL)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Community voting</strong> for well verification</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Token redemption</strong> at registered well locations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Real-time network analytics</strong> dashboard</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Water quality testing UI</strong> (simulated lab data)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Well profile pages</strong> with quality test displays</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Redemption payout tracking</strong> (simulated settlements)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-green-400">Simulated transaction IDs</strong> (blockchain-compatible format)</span>
                  </li>
                </ul>
                <div className="mt-6 bg-green-900/40 p-4 rounded-lg border border-green-500/30">
                  <p className="text-green-200 text-sm">
                    <strong>All features functional</strong> without requiring Solana wallet connection. 
                    Purchase tokens, participate in voting, and explore the full platform today.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-900/40 to-indigo-900/40 border-blue-500/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-blue-500/30 text-blue-300 border-2 border-blue-400 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl">
                    →
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Planned (Mainnet)</h3>
                    <div className="text-blue-400 font-mono text-sm">Q1-Q2 2026</div>
                  </div>
                </div>
                <ul className="space-y-3 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">Solana SPL token deployment</strong> to mainnet</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">On-chain minting/burning</strong> operations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">Dynamic pricing algorithm</strong> with live multipliers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">DEX listings</strong> (Jupiter, Raydium)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">Jupiter TWAP oracle</strong> integration (15-min)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">USDC reserve pool activation</strong> (30-day buffer)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">Real bank settlements</strong> for well owner payouts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">Third-party lab integration</strong> for water quality testing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">Circuit breaker throttling</strong> (divergence monitoring)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0"></div>
                    <span><strong className="text-blue-400">Liquidity mining incentives</strong></span>
                  </li>
                </ul>
                <div className="mt-6 bg-blue-900/40 p-4 rounded-lg border border-blue-500/30">
                  <p className="text-blue-200 text-sm">
                    <strong>Migration Timeline:</strong> Q1 2026 testnet deployment, Q2 2026 mainnet launch. 
                    Seamless user migration from simulation to blockchain.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <Card className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 border-purple-500/30 backdrop-blur-sm">
              <CardContent className="p-8">
                <h4 className="font-bold text-white text-xl mb-4">Why Simulation Mode First?</h4>
                <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-300">
                  <div>
                    <div className="text-purple-400 font-semibold mb-2">Risk Mitigation</div>
                    <p>Test all platform mechanics, pricing algorithms, and user flows in a controlled environment before real blockchain deployment.</p>
                  </div>
                  <div>
                    <div className="text-cyan-400 font-semibold mb-2">Community Building</div>
                    <p>Onboard early well owners, verify water quality, and build initial token holder base before mainnet costs apply.</p>
                  </div>
                  <div>
                    <div className="text-pink-400 font-semibold mb-2">Seamless Migration</div>
                    <p>All simulation balances, wells, and data migrate to Solana SPL tokens at mainnet launch. Zero user action required.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Risk Disclosures */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Risk Disclosures</h2>
            <p className="text-xl text-gray-400">Critical considerations for informed decision-making</p>
          </div>

          <Card className="bg-gradient-to-br from-yellow-900/40 to-orange-900/40 border-yellow-500/50 backdrop-blur-sm mb-8">
            <CardContent className="p-10">
              <div className="flex items-start gap-4 mb-6">
                <AlertTriangle className="w-12 h-12 text-yellow-400 flex-shrink-0" />
                <div>
                  <p className="text-yellow-200 font-semibold text-lg mb-2">
                    Investment in Genesis6:9 tokens involves significant risk. Please carefully consider the following:
                  </p>
                  <p className="text-gray-300 text-sm">
                    This is a <strong className="text-yellow-400">speculative RWA token</strong> with water-redemption utility. 
                    Participants should expect <strong className="text-yellow-400">price volatility and market risk</strong>.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-black/60 p-6 rounded-lg border border-red-500/30">
                  <h4 className="font-bold text-red-400 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                    Regulatory Risk
                  </h4>
                  <p className="text-gray-300 text-sm">
                    Cryptocurrency and tokenized asset regulations are evolving. Future regulatory changes may impact 
                    platform operations, token transferability, or redemption capabilities. Jurisdictional restrictions may apply.
                  </p>
                </div>

                <div className="bg-black/60 p-6 rounded-lg border border-orange-500/30">
                  <h4 className="font-bold text-orange-400 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                    Market Risk
                  </h4>
                  <p className="text-gray-300 text-sm">
                    Token prices on decentralized exchanges may deviate from calculated platform prices. While arbitrage 
                    mechanisms provide anchoring, market volatility can occur. Past performance does not guarantee future results.
                  </p>
                </div>

                <div className="bg-black/60 p-6 rounded-lg border border-purple-500/30">
                  <h4 className="font-bold text-purple-400 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    Technical Risk
                  </h4>
                  <p className="text-gray-300 text-sm">
                    Blockchain technology and smart contracts carry inherent risks including bugs, network congestion, 
                    and potential exploits. We implement security best practices and audits, but cannot guarantee absolute security.
                  </p>
                </div>

                <div className="bg-black/60 p-6 rounded-lg border border-blue-500/30">
                  <h4 className="font-bold text-blue-400 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    Liquidity Risk
                  </h4>
                  <p className="text-gray-300 text-sm">
                    While tokens can be redeemed for water at network locations, secondary market liquidity depends on DEX 
                    trading volume. Low liquidity may result in price slippage or difficulty executing large trades.
                  </p>
                </div>

                <div className="bg-black/60 p-6 rounded-lg border border-green-500/30">
                  <h4 className="font-bold text-green-400 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Infrastructure & Environmental Risk
                  </h4>
                  <p className="text-gray-300 text-sm mb-3">
                    Water well operations depend on physical infrastructure, water table levels, and environmental conditions. 
                    Well performance may vary with drought, seasonal changes, aquifer depletion, maintenance failures, or access restrictions. 
                    Future wells joining the network may have different drought resilience than the Genesis Well.
                  </p>
                  <p className="text-gray-300 text-sm">
                    <strong className="text-gray-200">Historical Note:</strong> During the 2025 New Hampshire drought, municipal wells 
                    in Colebrook ran dry while a customer's flowing artesian well in Colebrook continued operating at 15 GPM. This demonstrated 
                    potential drought resilience for flowing artesian wells, though past performance does not guarantee future results 
                    or apply to all network wells.
                  </p>
                </div>

                <div className="bg-black/60 p-6 rounded-lg border border-cyan-500/30">
                  <h4 className="font-bold text-cyan-400 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                    Operational Risk
                  </h4>
                  <p className="text-gray-300 text-sm">
                    Redemption utility provides a reference floor subject to available reserves, participating well locations, 
                    and jurisdictional regulations. Not a guaranteed price floor or buyback obligation.
                  </p>
                </div>
              </div>

              <div className="mt-6 bg-gradient-to-r from-red-900/40 to-orange-900/40 p-6 rounded-lg border border-red-500/30">
                <p className="text-gray-300 text-sm">
                  <strong className="text-red-400">⚠️ Important:</strong> Only invest what you can afford to lose. 
                  This is a high-risk speculative asset with both upside potential and significant downside risk. 
                  Consult with financial advisors before making investment decisions. Not financial advice.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Final CTA */}
        <section className="text-center py-16">
          <Card className="bg-gradient-to-r from-purple-900/60 to-pink-900/60 border-purple-400/50 backdrop-blur-sm">
            <CardContent className="p-12">
              <h2 className="text-4xl font-bold text-white mb-4">Ready to Trade RWA Water?</h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Start with as little as $10. No minimum. No lock-ups. Full transparency.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={() => window.location.href = '/'}
                  size="lg"
                  className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white text-xl px-12 py-7"
                  data-testid="button-buy-tokens-footer"
                >
                  <Coins className="w-6 h-6 mr-2" />
                  Buy G69 Tokens
                </Button>
                <Button 
                  onClick={() => window.location.href = '/'}
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-2 border-purple-400/50 text-purple-300 hover:bg-purple-500/10 text-xl px-12 py-7"
                  data-testid="button-dashboard"
                >
                  View Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

      </div>

      {/* Footer */}
      <footer className="bg-black/60 border-t border-purple-500/20 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400 text-sm">
            Genesis 6:9 (G69) • RWA Water Infrastructure Token
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Current Phase: Simulation Mode • Solana Mainnet Launch Q2 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
