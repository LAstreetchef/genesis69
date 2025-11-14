import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import NavigationHeader from "@/components/navigation-header";
import landscapeImage from "@assets/waterwell_1760102273185.jpg";

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      {/* Hero Section with Background Image */}
      <div 
        className="relative bg-cover bg-center py-20"
        style={{ backgroundImage: `url(${landscapeImage})` }}
      >
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-6 mb-8">
            <h3 className="text-2xl font-bold mb-4">Own Water Rights. Redeem On-Chain.</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-lg">
              <div>💧 <strong>Buy Tokens</strong><br />Own tokenized water rights</div>
              <div>🌊 <strong>Redeem Water</strong><br />Collect at our Genesis Well</div>
              <div>📈 <strong>Track Value</strong><br />Transparent on-chain pricing</div>
            </div>
          </div>

          <Button 
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-green-500 hover:bg-green-600 text-white text-xl px-8 py-4 font-bold"
            data-testid="button-see-how"
          >
            How It Works ⬇️
          </Button>
        </div>
      </div>
      {/* How It Works Section */}
      <div id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            How G69 Works - Simple & Transparent
          </h2>
          <p className="text-xl text-gray-600">
            Buy tokenized water rights from our verified Genesis Well in Colebrook, NH
          </p>
        </div>

        {/* Step 1 */}
        <Card className="bg-white shadow-lg mb-12">
          <CardContent className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center mb-4">
                  <div className="bg-green-500 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4" data-testid="badge-step-1">1</div>
                  <h3 className="text-2xl font-bold text-gray-900" data-testid="heading-step-1">Buy G69 Tokens</h3>
                </div>
                <p className="text-lg text-gray-600 mb-6">
                  Purchase tokenized water rights directly from G69's Genesis Well using Stripe. Simple, secure, and instant.
                </p>
                <ul className="text-lg space-y-2 mb-6">
                  <li>✅ <strong>Each token = 1 fl oz</strong> of verified spring water</li>
                  <li>✅ <strong>Dynamic pricing</strong> - Base price $0.00249/token with market-driven adjustments</li>
                  <li>✅ <strong>Pay with Stripe</strong> - Credit card, debit card, or bank transfer</li>
                  <li>✅ <strong>Instant minting</strong> - Tokens appear in your wallet within minutes</li>
                </ul>
                <p className="text-gray-600 mb-4">
                  <strong>Example:</strong> Buy 128,000 tokens (1,000 fl oz / 7.8 gallons) for approximately $318.72 at base price.
                </p>
                <Button 
                  onClick={() => window.location.href = '/buy-water'}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold"
                  data-testid="button-buy-tokens"
                >
                  Buy Tokens Now →
                </Button>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-lg p-6 border-2 border-green-500">
                <div className="bg-green-600 text-white p-4 rounded mb-4 text-center">
                  <i className="fas fa-shopping-cart text-3xl"></i>
                </div>
                <h4 className="font-bold text-lg mb-2 text-center" data-testid="heading-purchase-example">Simple Purchase Process</h4>
                <p className="text-gray-600 text-center mb-4">Three clicks to own water rights</p>
                <div className="space-y-3">
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">1. Enter Amount</span>
                      <span className="text-green-600">128,000 tokens</span>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">2. Pay with Stripe</span>
                      <span className="text-green-600">$318.72</span>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">3. Receive Tokens</span>
                      <span className="text-green-600">✓ Instant</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step 2 */}
        <Card className="bg-white shadow-lg mb-12">
          <CardContent className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="order-2 lg:order-1">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-100 rounded-lg p-6 border-2 border-blue-500">
                  <div className="bg-blue-600 text-white p-4 rounded mb-4 text-center">
                    <i className="fas fa-certificate text-3xl"></i>
                  </div>
                  <h4 className="font-bold text-lg mb-4 text-center" data-testid="heading-genesis-well">Genesis Well - Colebrook, NH</h4>
                  <div className="space-y-3">
                    <div className="bg-white p-3 rounded shadow-sm">
                      <div className="font-semibold text-sm text-gray-700 mb-1">📍 Location</div>
                      <div className="text-gray-900">Colebrook, New Hampshire</div>
                    </div>
                    <div className="bg-white p-3 rounded shadow-sm">
                      <div className="font-semibold text-sm text-gray-700 mb-1">💧 Capacity</div>
                      <div className="text-gray-900">20+ GPM verified flow rate</div>
                    </div>
                    <div className="bg-white p-3 rounded shadow-sm">
                      <div className="font-semibold text-sm text-gray-700 mb-1">✅ Quality</div>
                      <div className="text-gray-900">EPA/WHO compliant testing</div>
                    </div>
                  </div>
                  <Button 
                    onClick={() => window.location.href = '/well-profile/genesis_well'}
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white"
                    data-testid="button-view-well"
                  >
                    View Quality Tests →
                  </Button>
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <div className="flex items-center mb-4">
                  <div className="bg-blue-500 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4" data-testid="badge-step-2">2</div>
                  <h3 className="text-2xl font-bold text-gray-900" data-testid="heading-step-2">Your Water Rights</h3>
                </div>
                <p className="text-lg text-gray-600 mb-6">
                  Every G69 token represents real water at our Genesis Well in Colebrook, NH. You own the rights, backed by physical infrastructure.
                </p>
                <ul className="text-lg space-y-2 mb-6">
                  <li>✅ <strong>Real asset backing</strong> - Each token = 1 fl oz at verified well location</li>
                  <li>✅ <strong>Quality transparency</strong> - View lab test results, EPA compliance badges, test strip photos</li>
                  <li>✅ <strong>On-chain proof</strong> - Solana blockchain tracks all minting and redemptions</li>
                  <li>✅ <strong>G69 operated</strong> - We own and maintain the Genesis Well infrastructure</li>
                </ul>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                  <p className="text-gray-700">
                    <strong>Transparency:</strong> Unlike bottled water companies, we show you exactly where your water comes from. 
                    View real-time quality tests, flow rates, and on-chain verification for complete peace of mind.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step 3 */}
        <Card className="bg-white shadow-lg mb-12">
          <CardContent className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center mb-4">
                  <div className="bg-green-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4" data-testid="badge-step-3">3</div>
                  <h3 className="text-2xl font-bold text-gray-900" data-testid="heading-step-3">Redeem When Ready</h3>
                </div>
                <p className="text-lg text-gray-600 mb-6">
                  When you need water, burn your tokens on-chain and collect at Genesis Well. Simple, transparent, and deflationary.
                </p>
                
                <div className="bg-green-50 border-2 border-green-400 p-6 rounded-lg mb-6">
                  <h4 className="text-xl font-bold text-green-800 mb-4">🔥 Deflationary Redemption Process</h4>
                  <ul className="text-lg space-y-3 mb-4">
                    <li className="flex items-start">
                      <span className="text-green-600 mr-2 mt-1">✓</span>
                      <span><strong>On-chain burn</strong> - Tokens are permanently destroyed when redeemed</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-600 mr-2 mt-1">✓</span>
                      <span><strong>Collect at Genesis Well</strong> - Pick up your water in Colebrook, NH</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-600 mr-2 mt-1">✓</span>
                      <span><strong>Reduces supply</strong> - Every redemption decreases total circulating tokens</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-600 mr-2 mt-1">✓</span>
                      <span><strong>Benefits holders</strong> - Lower supply can support price appreciation</span>
                    </li>
                  </ul>
                  <div className="bg-white p-4 rounded shadow-sm">
                    <div className="font-mono text-sm text-gray-700">
                      Redemption: Burn 128,000 tokens → Collect 7.8 gallons
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-6">
                  <p className="text-gray-700 mb-3">
                    <strong>Example:</strong> You hold 128,000 G69 tokens (1,000 fl oz). When you need water, submit a redemption request, 
                    burn the tokens on-chain, and schedule pickup at Genesis Well. Your tokens are permanently removed from circulation.
                  </p>
                  <p className="text-gray-700">
                    <strong>Cost savings:</strong> Tokens purchased at $0.00249 provide ~36% savings vs Genesis Well retail water ($0.50/gal = $0.0039/oz). 
                    Prepay and save compared to walk-up retail pricing.
                  </p>
                </div>

                <Button 
                  onClick={() => window.location.href = '/token-redemption'}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold mb-4"
                  data-testid="button-redeem-tokens"
                >
                  Start Redemption →
                </Button>

                <p className="text-gray-600 text-sm">
                  <strong>Note:</strong> Redemptions are irreversible. Tokens are burned permanently on the Solana blockchain. 
                  Plan your water needs accordingly.
                </p>
              </div>
              <div className="bg-gradient-to-br from-purple-600 to-blue-600 text-white rounded-lg p-6">
                <div className="text-center mb-4">
                  <i className="fas fa-fire text-4xl"></i>
                </div>
                <h4 className="font-bold text-xl mb-4 text-center" data-testid="heading-deflationary">Deflationary Token Model</h4>
                <div className="space-y-3">
                  <div className="bg-white bg-opacity-20 backdrop-blur-sm p-4 rounded">
                    <div className="font-bold mb-2">Initial Supply</div>
                    <div className="text-3xl font-bold">1,000,000,000</div>
                    <div className="text-sm opacity-90">Total tokens minted</div>
                  </div>
                  <div className="text-center py-2">
                    <div className="text-2xl">⬇️</div>
                    <div className="text-sm opacity-90">Redemptions burn tokens</div>
                  </div>
                  <div className="bg-white bg-opacity-30 backdrop-blur-sm p-4 rounded border-2 border-white">
                    <div className="font-bold mb-2">Circulating Supply</div>
                    <div className="text-3xl font-bold">Decreases Over Time</div>
                    <div className="text-sm opacity-90">Every redemption = permanent burn</div>
                  </div>
                  <div className="text-center py-2">
                    <div className="text-2xl">📈</div>
                    <div className="text-sm opacity-90">Lower supply supports value</div>
                  </div>
                  <div className="bg-green-400 bg-opacity-20 backdrop-blur-sm p-4 rounded">
                    <div className="font-bold mb-2">Holder Benefit</div>
                    <div className="text-lg">Scarcity increases as water is redeemed</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Token Holder Dual Paths */}
        <Card className="bg-white shadow-lg mb-12 border-4 border-blue-500">
          <CardContent className="p-8">
            <h3 className="text-4xl font-bold text-center mb-4 text-gray-900">
              🔀 Two Ways to Use G69 Tokens
            </h3>
            <p className="text-center text-xl text-gray-600 mb-10">
              Buy tokens at $0.00249 base price, then choose your path:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Path 1: Trade on DEX */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-lg p-8 border-2 border-green-500">
                <div className="text-center mb-6">
                  <div className="bg-green-600 text-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-exchange-alt text-3xl"></i>
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">💹 Trade on DEX</h4>
                  <p className="text-green-700 font-semibold">Secondary Market Access</p>
                </div>
                <ul className="space-y-3 text-gray-700 mb-6">
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>Market trading</strong> - Access secondary market liquidity on decentralized exchanges</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>Price discovery</strong> - Market-driven pricing based on supply/demand dynamics</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>Network effects</strong> - Price responds to well growth and redemption activity</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>DEX listing Q2 2026</strong> - Trade on Raydium with liquidity pools</span>
                  </li>
                </ul>
                <div className="bg-green-600 text-white p-4 rounded-lg text-center">
                  <p className="font-bold text-lg">Water-Backed RWA Token</p>
                  <p className="text-sm text-green-100 mt-1">Trade or redeem dual functionality</p>
                </div>
              </div>

              {/* Path 2: Redeem for Water */}
              <div className="bg-gradient-to-br from-blue-50 to-cyan-100 rounded-lg p-8 border-2 border-blue-500">
                <div className="text-center mb-6">
                  <div className="bg-blue-600 text-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-tint text-3xl"></i>
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">💧 Redeem for Water</h4>
                  <p className="text-blue-700 font-semibold">Anchored Redemption Value</p>
                </div>
                <ul className="space-y-3 text-gray-700 mb-6">
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">✓</span>
                    <span><strong>Physical water redemption</strong> - Exchange tokens for actual water at verified wells</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">✓</span>
                    <span><strong>Anchored reference value</strong> - Redemption provides ~31-34% cost savings vs Colebrook NH water ($0.000830/oz) depending on fees (subject to reserves, participating wells, jurisdictional availability)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">✓</span>
                    <span><strong>Burns tokens permanently</strong> - Redemptions reduce total circulating supply</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">✓</span>
                    <span><strong>Network of verified wells</strong> - 9+ locations and growing</span>
                  </li>
                </ul>
                <div className="bg-blue-600 text-white p-4 rounded-lg text-center">
                  <p className="font-bold text-lg">Water Redemption Utility</p>
                  <p className="text-sm text-blue-100 mt-1">Redeem for physical water at verified locations</p>
                </div>
              </div>
            </div>

            <div className="mt-8 bg-purple-50 border-l-4 border-purple-500 p-6 rounded">
              <h5 className="font-bold text-xl mb-3 text-gray-900">
                🏛️ Speculative RWA Token Backed by Physical Water
              </h5>
              <p className="text-gray-700 mb-3">
                <strong>G69 is an RWA (Real-World Asset) instrument</strong> that provides <strong>direct ownership of tokenized 
                water rights</strong>. Each token equals one ounce of verified spring water from our Genesis Well, creating 
                a bridge between <strong>tangible resource ownership</strong> and <strong>digital liquidity</strong>.
              </p>
              <p className="text-gray-700">
                Token holders benefit from dual utility: redeem for physical water at cost savings, or access secondary market 
                liquidity through DEX trading. This structure <strong>democratizes access to water ownership</strong> and 
                <strong>provides transparent, on-chain proof</strong> of your water rights without traditional bottled water 
                markup or corporate intermediaries.
              </p>
            </div>
          </CardContent>
        </Card>


        {/* Water Quality Transparency Section */}
        <Card className="bg-white shadow-lg mb-12 border-4 border-green-500">
          <CardContent className="p-8">
            <div className="bg-blue-50 border-2 border-blue-400 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800 text-center">
                <strong>🧪 Beta Feature:</strong> Quality testing UI is live with simulated data. Real third-party lab testing activates at mainnet launch.
              </p>
            </div>
            <div className="text-center mb-8">
              <div className="bg-green-600 text-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-flask text-3xl"></i>
              </div>
              <h3 className="text-4xl font-bold text-gray-900 mb-4">
                🧪 Water Quality Transparency (Vision)
              </h3>
              <p className="text-xl text-gray-600">
                See test results and compliance data before you redeem
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6">
                <h4 className="font-bold text-xl mb-4 text-gray-900">
                  <i className="fas fa-check-circle text-green-600 mr-2"></i>
                  10-Parameter Laboratory Testing
                </h4>
                <div className="space-y-2 text-gray-700">
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>pH Level</strong> - Acidity/alkalinity balance</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>Hardness</strong> - Mineral content</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>Bacteria</strong> - Microbiological safety</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>Lead & Arsenic</strong> - Heavy metal screening</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    <span><strong>Nitrates</strong> - Agricultural runoff</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    <span>...and 5 more parameters</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-6">
                <h4 className="font-bold text-xl mb-4 text-gray-900">
                  <i className="fas fa-certificate text-blue-600 mr-2"></i>
                  EPA/WHO Compliance Badges
                </h4>
                <div className="space-y-3">
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">EPA Compliant</span>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">✓ PASS</span>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">WHO Standards</span>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">✓ PASS</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-3">
                    All test results verified against EPA and WHO drinking water standards. Green badges = safe to drink.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-lg mb-6">
              <h5 className="font-bold text-lg mb-3 text-gray-900">
                <i className="fas fa-eye mr-2"></i>
                See Before You Redeem
              </h5>
              <p className="text-gray-700 mb-3">
                Our Genesis Well has a dedicated profile page showing complete quality history, lab reports, and actual test strip photos. 
                Click "View water quality tests" on the redemption page to see everything before you collect your water.
              </p>
              <div className="bg-white p-4 rounded shadow-sm">
                <div className="font-mono text-sm text-blue-600">/well-profile/genesis_well</div>
                <p className="text-xs text-gray-500 mt-1">View Genesis Well quality reports with test strip photos</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 mb-1">Weekly/Monthly</div>
                <div className="text-sm text-gray-600">Testing Schedule</div>
              </div>
              <div className="text-center p-4 bg-indigo-50 rounded-lg">
                <div className="text-2xl font-bold text-indigo-600 mb-1">Real Lab Photos</div>
                <div className="text-sm text-gray-600">Test Strip Evidence</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600 mb-1">Quality Alerts</div>
                <div className="text-sm text-gray-600">Instant Notifications</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Asset-Backed RWA Token Section */}
        <Card className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg mb-12">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h3 className="text-4xl font-bold mb-4">
                Water-Backed RWA Token
              </h3>
              <p className="text-2xl text-purple-100 mb-2">
                1 G69 = 1 ounce redeemable water + market trading access
              </p>
              <div className="flex justify-center gap-4 text-lg mt-4">
                <span className="bg-white bg-opacity-20 px-4 py-2 rounded">✅ Deflationary</span>
                <span className="bg-white bg-opacity-20 px-4 py-2 rounded">✅ Transparent</span>
                <span className="bg-white bg-opacity-20 px-4 py-2 rounded">✅ Speculative RWA</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-4xl mb-3">💧</div>
                <h4 className="font-bold text-xl mb-3">Water Redemption</h4>
                <p className="text-purple-100">
                  Primary utility: redeem for physical water at verified well locations. Secondary option: DEX market trading.
                </p>
              </div>

              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-4xl mb-3">🌍</div>
                <h4 className="font-bold text-xl mb-3">Market Access</h4>
                <p className="text-purple-100">
                  Access secondary market liquidity through DEX platforms with on-chain transparency and trading functionality.
                </p>
              </div>

              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-4xl mb-3">🔒</div>
                <h4 className="font-bold text-xl mb-3">Anchored Value</h4>
                <p className="text-purple-100">
                  Redemption anchored to Colebrook water ($0.000830/oz) providing ~31-34% savings (subject to reserves and jurisdictional availability).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Token Holder Benefits */}
        <Card className="bg-white border-2 border-purple-300 shadow-lg mb-12">
          <CardContent className="p-8">
            <h3 className="text-3xl font-bold text-center mb-6 text-gray-900">
              💼 Token Holder Benefits
            </h3>
            <p className="text-center text-gray-600 mb-8 text-lg">
              G69 tokens provide water access and market liquidity functionality
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6">
                <div className="flex items-start">
                  <div className="bg-indigo-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0">
                    <i className="fas fa-tint"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2 text-gray-900">Physical Asset Access</h4>
                    <p className="text-gray-700">
                      Each token represents redeemable water from our verified Genesis Well infrastructure in Colebrook, NH.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6">
                <div className="flex items-start">
                  <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0">
                    <i className="fas fa-exchange-alt"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2 text-gray-900">Market Liquidity</h4>
                    <p className="text-gray-700">
                      Trade on DEX platforms for liquidity access, with market-driven pricing based on supply/demand.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-lg p-6">
                <div className="flex items-start">
                  <div className="bg-green-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0">
                    <i className="fas fa-link"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2 text-gray-900">On-Chain Transparency</h4>
                    <p className="text-gray-700">
                      Full audit trail of all transactions with transparent network metrics and quality testing data.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6">
                <div className="flex items-start">
                  <div className="bg-purple-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0">
                    <i className="fas fa-water"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2 text-gray-900">Cost Savings</h4>
                    <p className="text-gray-700">
                      Redemption provides ~31-34% cost savings vs local municipal water rates (subject to conditions).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 bg-indigo-50 border-l-4 border-indigo-500 p-6 rounded">
              <h5 className="font-bold text-lg mb-3 text-gray-900">
                <i className="fas fa-cog mr-2"></i>
                Genesis Well Infrastructure
              </h5>
              <ul className="space-y-2 text-gray-700">
                <li>✅ <strong>Quality Testing:</strong> 10-parameter lab testing with EPA/WHO compliance verification</li>
                <li>✅ <strong>Real Asset Backing:</strong> Each G69 token represents 1 ounce of verified, redeemable water from Genesis Well</li>
                <li>✅ <strong>Deflationary Model:</strong> Token redemptions permanently reduce circulating supply</li>
                <li>✅ <strong>Transparent Metrics:</strong> Public data for Genesis Well quality tests and redemptions</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Trust & Safety Section */}
        <Card className="bg-blue-50 border-2 border-blue-200 shadow-lg mb-12">
          <CardContent className="p-8 text-center">
            <h3 className="text-3xl font-bold text-blue-900 mb-4">
              🛡️ Liquid. Decentralized. Transparent.
            </h3>
            <p className="text-gray-600 italic mb-6">
              "Built on the integrity that Noah walked with"
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-shield-alt text-2xl"></i>
                </div>
                <h4 className="font-bold text-lg mb-2">Secure</h4>
                <p className="text-gray-700">Bank-level security protecting your water rights. We do things the right way.</p>
              </div>
              <div className="text-center">
                <div className="bg-green-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-check-circle text-2xl"></i>
                </div>
                <h4 className="font-bold text-lg mb-2">Verified Quality</h4>
                <p className="text-gray-700">EPA/WHO compliant water quality testing. Complete transparency on what you're buying.</p>
              </div>
              <div className="text-center">
                <div className="bg-purple-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-handshake text-2xl"></i>
                </div>
                <h4 className="font-bold text-lg mb-2">On-Chain Proof</h4>
                <p className="text-gray-700">Full blockchain transparency. See every transaction. No hidden fees or fine print.</p>
              </div>
            </div>
            <p className="text-lg text-gray-700">
              <strong>Started in Colebrook, New Hampshire.</strong> We believe in honest work, clean water, and serving our community.
            </p>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg">
          <CardContent className="p-8 text-center">
            <h3 className="text-3xl font-bold mb-4">Ready to Own Water Rights?</h3>
            <p className="text-xl mb-8">
              Buy G69 tokens and own verified water rights from our Genesis Well.
              Simple purchase, transparent pricing, real asset backing.
            </p>
            <div className="space-y-4">
              <Button 
                onClick={() => window.location.href = '/buy-water'}
                className="bg-white text-green-600 hover:bg-gray-100 text-xl px-8 py-4 font-bold mr-4"
                data-testid="button-buy-water-cta"
              >
                <i className="fas fa-shopping-cart mr-2"></i>
                Buy Water Tokens Now
              </Button>
              <Button 
                onClick={() => window.location.href = '/'}
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-green-600 text-lg px-6 py-3"
                data-testid="button-learn-more"
              >
                Learn More About Genesis6:9
              </Button>
            </div>
            <p className="text-sm mt-6 text-blue-100">
              Questions? Email hello@genesis69.com for more information
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}