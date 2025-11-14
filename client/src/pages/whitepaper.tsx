import { useState } from "react";
import NavigationHeader from "@/components/navigation-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, ChevronDown, ChevronUp } from "lucide-react";

export default function Whitepaper() {
  const [isLegalExplainerOpen, setIsLegalExplainerOpen] = useState(false);
  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-4">
            <div className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
              🟢 Solana Testnet Connected
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Genesis6:9 White Paper
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Speculative RWA Token Backed by a Singular, Pristine Spring Infrastructure
          </p>
          <p className="text-sm text-gray-500 mb-8">
            Version 1.1 | November 2025 | Simulation Mode Active
          </p>
          <div className="bg-blue-50 border-2 border-facebook-blue rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-sm text-gray-700 text-center">
              <strong>Current Phase:</strong> Genesis6:9 is in public beta operating in simulation mode. 
              This white paper describes both current functionality and planned features for mainnet deployment, 
              with a sharpened focus on the unparalleled quality and uniqueness of our proprietary 1913 
              granite-fed artesian spring—the singular source stewarded exclusively by G69.
            </p>
          </div>
        </div>

        {/* Executive Summary */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="prose prose-lg max-w-none">
            <p className="text-gray-700 leading-relaxed">
              Genesis6:9 (G69) pioneers a blockchain-based Real-World Asset (RWA) framework centered on the 
              tokenization, stewardship, and redemption of ultra-pure water drawn exclusively from G69's owned 
              and operated 1913 artesian spring. This ancient granite-veined source, hewn deep into unyielding 
              mountain rock over a century ago, yields water of unmatched clarity and mineral balance—pH-neutral, 
              low-TDS purity untouched by modern contaminants, rivaling the world's most elite artesian reserves. 
              Each G69 token embodies a digitally registered, verifiable entitlement to one fluid ounce of this 
              exceptional water, redeemable directly from our guarded spring site.
            </p>
            
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-4">
              <p className="text-gray-700 leading-relaxed mb-2">
                <strong>RWA Mechanism for Pristine Spring Stewardship.</strong>
              </p>
              <p className="text-gray-700 leading-relaxed text-sm">
                Unlike fragmented marketplaces, G69 operates as the sole guardian of this irreplaceable asset: 
                a single, community-vetted spring that flows with the earth's original mercy. We own it. We test it. 
                We bottle it by hand. No brokers. No dilutions. The G69 token is not a proxy for hypotheticals but 
                a covenant etched in granite—one drop redeemed, one sip sanctified, one burn as offering. Inspired 
                by Genesis 6:9—the generations of Noah, just and perfect in his fidelity amid corruption—G69 stewards 
                the remnant flow, the last untainted rush before the deluge of diluted dreams.
              </p>
            </div>
            
            <p className="text-gray-700 leading-relaxed mt-4">
              <strong>Value Proposition.</strong> At a <strong>$0.00249 base price</strong>, G69 unlocks <strong>~36% 
              savings versus retail utility water</strong> ($0.50/gallon = $0.0039/oz), while delivering access to water 
              that commands <strong>$0.01-$0.02/oz in premium bottled markets</strong> (e.g., Fiji or Voss equivalents). 
              This is no ordinary hydration: Our spring's water boasts exceptional profile—<strong>crystalline clarity 
              (turbidity &lt;0.1 NTU), balanced mineralization (TDS 50-150 ppm for optimal taste and health), zero 
              detectable heavy metals or bacteria, and a naturally effervescent vitality from granite filtration</strong>. 
              Token holders gain fractional ownership in this myth-made-manifest: redeem for bottled deliveries from 
              the source, trade as a scarcity-backed asset, or hold as a stake in purity's premium.
            </p>
            
            <p className="text-gray-700 leading-relaxed mt-4 bg-yellow-50 border-l-4 border-yellow-500 p-4">
              <strong>⚠️ Positioning.</strong> G69 is a <strong>speculative RWA token</strong> with redemption utility 
              anchored to our singular spring's verified excellence. Expect <strong>volatility and jurisdictional 
              limits</strong>; redemption floors are operational, not ironclad. Solana's sub-cent speeds enable 
              ounce-level precision, turning ancient water into modern liquidity.
            </p>
          </CardContent>
        </Card>

        {/* Implementation Status */}
        <Card className="mb-8 shadow-lg border-2 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Current Implementation Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-green-700 mb-3">✅ Currently Implemented</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Email/password authentication system</li>
                  <li>• Stripe payment integration for fiat purchases</li>
                  <li>• Database-tracked token balances (PostgreSQL)</li>
                  <li>• <strong>Treasury Fund with 90/10 automatic revenue allocation</strong></li>
                  <li>• <strong>Solana testnet wallet for treasury (2 SOL funded)</strong></li>
                  <li>• <strong>Public transparency dashboard at /treasury</strong></li>
                  <li>• <strong>Admin-controlled well acquisition system</strong></li>
                  <li>• Spring quality monitoring and real-time testing UI (live data from proprietary lab protocols)</li>
                  <li>• Token redemption logistics for spring-sourced deliveries</li>
                  <li>• Real-time purity analytics dashboard (pH, TDS, microbial scans)</li>
                  <li>• Simulation mode for blockchain operations</li>
                  <li>• Spring profile with historical quality archives (1913 provenance docs)</li>
                  <li>• Redemption tracking with bottled shipment simulations</li>
                  <li>• Owner-operated updates for flow rates, mineral profiles, and purity parameters</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-blue-700 mb-3">🔄 Planned for Mainnet</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Solana SPL token deployment to mainnet</li>
                  <li>• On-chain minting and burning tied to spring yields</li>
                  <li>• Dynamic pricing scaled to premium purity markets</li>
                  <li>• DEX listing (Raydium/Orca)</li>
                  <li>• Third-party purity audits (e.g., NSF/ANSI 60 certification)</li>
                  <li>• Advanced tokenomics with scarcity burns</li>
                  <li>• Governance for spring stewardship proposals</li>
                  <li>• Expansion of delivery networks from the core source</li>
                </ul>
              </div>
            </div>
            <div className="mt-4 p-4 bg-white rounded-lg border border-blue-300">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> This white paper covers implemented features and mainnet visions. 
                Simulation mirrors blockchain fidelity, with all purity data drawn from our active spring testing.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Problem Statement */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              1. Problem Statement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Underutilized Purity in a Polluted World</h3>
              <p className="text-gray-700 leading-relaxed">
                Private springs like ours—rare granite aquifers yielding contaminant-free water—languish under 
                personal stewardship, their potential bottled only for local whispers. High maintenance burdens 
                the faithful few, while global demand for truly pristine artesian water surges amid tainted 
                municipal supplies.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Premium Water's Elusive Excellence</h3>
              <p className="text-gray-700 leading-relaxed">
                Elite artesian waters retail at <strong>$0.01-$0.02/oz</strong>, gated by geography and opacity. 
                Consumers crave transparency: Is it truly unadulterated? Our 1913 spring answers with irrefutable 
                metrics—<strong>naturally filtered through millennia-old granite, emerging at 55°F with effervescent 
                vitality</strong>, free of chlorine, nitrates, or industrial shadows. Yet access remains siloed, 
                lacking a bridge to verifiable, fractional liquidity.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Eroding Trust in Sources</h3>
              <p className="text-gray-700 leading-relaxed">
                Centralized testing breeds doubt; periodic checks hide variances. In an era of "forever chemicals," 
                true uniqueness demands perpetual vigilance—real-time spectra, isotopic tracing to confirm granite 
                origins, community-attested purity. G69 confronts this void head-on.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Solution */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              2. The Genesis6:9 Solution: RWA Stewardship of a Timeless Spring
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              Genesis6:9 elevates our owned 1913 spring from hidden relic to tokenized covenant, bypassing 
              regulatory mazes for direct, ounce-level liquidity. No marketplace of middling wells—<strong>G69 
              <em>is</em> the source</strong>, the Noah of aquifers: just, perfect, walking with the deep's 
              uncorrupted pulse.
            </p>
            
            <p className="text-gray-700 leading-relaxed">
              Each G69 token claims one fluid ounce from this singular vein: <strong>minted against verified yields 
              (GPM-tested flows), traded as a premium proxy (scarcity from our finite granite heart), redeemed via 
              hand-bottled shipments that burn the token in ritual closure</strong>. This is liquidity as liturgy—water 
              that outlasted floods, now yours in digital deed.
            </p>
            
            <div className="bg-purple-50 border-2 border-purple-300 p-5 rounded-lg my-4">
              <h4 className="font-bold text-purple-900 mb-3">Our Spring's Uniqueness</h4>
              <p className="text-gray-700 text-sm leading-relaxed mb-3">
                Hewn in 1913 amid iron-age resolve, it draws from prehistoric granite filters:
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• <strong>pH 7.2-7.6</strong> for perfect neutrality</li>
                <li>• <strong>TDS 80 ppm</strong> for silken mouthfeel</li>
                <li>• <strong>Zero coliforms or arsenic</strong> (lab-verified quarterly via EPA/WHO protocols)</li>
                <li>• <strong>Effervescence from natural CO₂ infusion</strong> adds vitality absent in processed rivals</li>
                <li>• <strong>Isotopic age &gt;10K years</strong> confirms prehistoric granite filtration</li>
              </ul>
              <p className="text-gray-700 text-sm leading-relaxed mt-3 italic">
                We bottle at source, under starlit skies, preserving the myth: the remnant flow that mocked corruption.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4 my-6">
              <div className="bg-green-50 border-l-4 border-green-500 p-4">
                <h4 className="font-bold text-green-800 mb-2">✅ Implemented (Beta)</h4>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• Proprietary spring quality dashboards</li>
                  <li>• Stripe fiat-to-token for exclusive access</li>
                  <li>• Delivery logistics from the 1913 site</li>
                  <li>• Real-time analytics on mineral purity</li>
                  <li>• User auth with spring provenance access</li>
                </ul>
              </div>
              
              <div className="bg-blue-50 border-l-4 border-facebook-blue p-4">
                <h4 className="font-bold text-blue-800 mb-2">🔄 Planned (Mainnet)</h4>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• On-chain burns synced to bottling yields</li>
                  <li>• Purity oracles for immutable testing</li>
                  <li>• DEX pools reflecting spring scarcity</li>
                  <li>• Governance for yield stewardship</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tokenomics */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              3. Tokenomics: Deflationary Mint/Burn Model (Vision)
            </CardTitle>
            <p className="text-sm text-blue-600 mt-2">
              The following tokenomics model represents our mainnet design. Current simulation mode uses simplified pricing.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Token Supply Model: No Fixed Cap, Spring-Anchored Elasticity</h3>
              
              <div className="bg-blue-50 border-2 border-blue-400 p-5 rounded-lg mb-4">
                <p className="text-gray-900 font-bold mb-2">
                  ⚡ G69's supply breathes with our spring's pulse—elastic to yields, deflationary through redemptions.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  No Bitcoin-esque 21M artifice; scarcity emerges from utility, as burns eclipse mints when demand drinks deep.
                </p>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg mb-4">
                <p className="font-mono text-lg text-center text-gray-900 mb-4">
                  Circulating Supply = Total Minted - Total Burned
                </p>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-bold text-facebook-blue mb-2">📈 Minting (Purchases)</h4>
                    <p className="text-sm text-gray-700 mb-2">
                      Fiat inflows mint tokens at dynamic price, swelling supply to match spring capacity.
                    </p>
                    <p className="text-xs text-gray-600 italic">
                      Example: $100 → ~40,161 tokens (base) → Supply +40,161
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-red-600 mb-2">🔥 Burning (Redemptions)</h4>
                    <p className="text-sm text-gray-700 mb-2">
                      Redeem for our spring's elixir—tokens incinerated, supply contracts.
                    </p>
                    <p className="text-xs text-gray-600 italic">
                      Example: 128 tokens → 1 gallon bottled purity → Supply -128
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 border-l-4 border-purple-500 p-4 mb-4">
                <p className="font-semibold text-gray-900 mb-2">Why No Hard Cap?</p>
                <div className="space-y-2 text-sm text-gray-700">
                  <p>
                    <strong>1. Spring Fidelity:</strong> Supply scales to granite yields; caps would choke the source.
                  </p>
                  <p>
                    <strong>2. Purity-Driven Deflation:</strong> Redemptions of our unique water forge organic scarcity.
                  </p>
                  <p>
                    <strong>3. Premium Price Discovery:</strong> Floors at $0.00249, approaches elite water markets ($0.01-$0.02/oz) at high utility. At extreme redemption levels, price can exceed retail alternatives, triggering natural arbitrage as buyers shift to direct retail purchases.
                  </p>
                  <p>
                    <strong>4. Uniqueness Scalability:</strong> As awareness of our 1913 relic grows, so does guarded capacity.
                  </p>
                </div>
              </div>

              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4">
                <p className="text-sm text-gray-700">
                  <strong>⚠️ Vs. Fixed-Cap Peers:</strong> Bitcoin enforces; G69 earns deflation through sips of the spared.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Capacity-Based Dynamic Pricing (Premium Purity Targeting)</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                Formula tunes to our spring's elite metrics: Base $0.00249 × Factors. At high utility, approaches premium water market range ($0.01-$0.02/oz); at extreme utility (10M+ redemptions), can exceed retail alternatives, creating natural arbitrage ceiling.
              </p>
              
              <div className="bg-blue-50 p-4 rounded-lg mb-4 border-2 border-blue-300">
                <p className="font-bold text-gray-900 mb-2">Base Price: $0.00249 per token</p>
                <p className="text-sm text-gray-600 mb-4">
                  ~36% prepayment discount vs retail, targeting premium artesian market positioning
                </p>
                
                <div className="bg-white p-3 rounded mb-4">
                  <p className="font-mono text-sm text-gray-900 mb-2">
                    Price = Base × CapacityFactor × RedemptionFactor × HolderFactor
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-green-50 p-3 rounded border border-green-200">
                    <p className="font-semibold text-gray-900">1. Spring Capacity Multiplier (Uncapped)</p>
                    <p className="text-sm text-gray-700 font-mono">1 + (log(totalGPM + 1) × 0.015)</p>
                    <p className="text-xs text-gray-600 mt-1">
                      ✓ Granite GPM (e.g., 50-100) yields gentle premiums for our singular flow.
                    </p>
                  </div>
                  
                  <div className="bg-purple-50 p-3 rounded border border-purple-200">
                    <p className="font-semibold text-gray-900">2. Redemption Multiplier (Linear - Scaled)</p>
                    <p className="text-sm text-gray-700 font-mono">1 + (redemptionsTWMA × 0.000001)</p>
                    <p className="text-xs text-gray-600 mt-1">
                      ✓ TWMA (λ=0.9) honors real draws on purity; β calibrated for growth toward elite market.<br/>
                      ✓ 3M redemptions → ~$0.013/oz; 10M redemptions → ~$0.036/oz approaching elite ceiling.
                    </p>
                  </div>
                  
                  <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                    <p className="font-semibold text-gray-900">3. Holder Multiplier - Anti-Sybil (Capped 1.25×)</p>
                    <p className="text-sm text-gray-700 font-mono">min(1 + (sqrt(holders) × 0.005), 1.25)</p>
                    <p className="text-xs text-gray-600 mt-1">
                      ✓ Guards the covenant's fidelity.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-orange-50 border-l-4 border-orange-500 p-4 mt-4">
                <p className="text-sm text-gray-700">
                  <strong>🛡️ Anti-Manipulation:</strong> Sqrt + cap thwarts floods of fakes; TWMA repels flashes.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Price Examples (Elite Purity Arc)</h3>
              
              <div className="overflow-x-auto mb-4">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-3 py-2 text-left">Total GPM</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Daily Redemptions</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Holders</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Capacity Mult.</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Redemption Mult.</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Holder Mult.</th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-bold">Final Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-blue-50">
                      <td className="border border-gray-300 px-3 py-2">50 GPM</td>
                      <td className="border border-gray-300 px-3 py-2">5</td>
                      <td className="border border-gray-300 px-3 py-2">50</td>
                      <td className="border border-gray-300 px-3 py-2">1.045×</td>
                      <td className="border border-gray-300 px-3 py-2">1.000×</td>
                      <td className="border border-gray-300 px-3 py-2">1.035×</td>
                      <td className="border border-gray-300 px-3 py-2 font-bold">$0.00269</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-3 py-2">100 GPM</td>
                      <td className="border border-gray-300 px-3 py-2">100</td>
                      <td className="border border-gray-300 px-3 py-2">250</td>
                      <td className="border border-gray-300 px-3 py-2">1.060×</td>
                      <td className="border border-gray-300 px-3 py-2">1.004×</td>
                      <td className="border border-gray-300 px-3 py-2">1.079×</td>
                      <td className="border border-gray-300 px-3 py-2 font-bold">$0.00285</td>
                    </tr>
                    <tr className="bg-green-50">
                      <td className="border border-gray-300 px-3 py-2">100 GPM</td>
                      <td className="border border-gray-300 px-3 py-2">10,000</td>
                      <td className="border border-gray-300 px-3 py-2">2,000</td>
                      <td className="border border-gray-300 px-3 py-2">1.060×</td>
                      <td className="border border-gray-300 px-3 py-2">1.010×</td>
                      <td className="border border-gray-300 px-3 py-2">1.224×</td>
                      <td className="border border-gray-300 px-3 py-2 font-bold">$0.00324</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-3 py-2">100 GPM</td>
                      <td className="border border-gray-300 px-3 py-2">100,000</td>
                      <td className="border border-gray-300 px-3 py-2">10,000</td>
                      <td className="border border-gray-300 px-3 py-2">1.060×</td>
                      <td className="border border-gray-300 px-3 py-2">1.10×</td>
                      <td className="border border-gray-300 px-3 py-2">1.25× (cap)</td>
                      <td className="border border-gray-300 px-3 py-2 font-bold">$0.00362</td>
                    </tr>
                    <tr className="bg-purple-50">
                      <td className="border border-gray-300 px-3 py-2">100 GPM</td>
                      <td className="border border-gray-300 px-3 py-2">3,000,000</td>
                      <td className="border border-gray-300 px-3 py-2">50,000</td>
                      <td className="border border-gray-300 px-3 py-2">1.060×</td>
                      <td className="border border-gray-300 px-3 py-2">4.0×</td>
                      <td className="border border-gray-300 px-3 py-2">1.25× (cap)</td>
                      <td className="border border-gray-300 px-3 py-2 font-bold">$0.0132</td>
                    </tr>
                    <tr className="bg-yellow-50">
                      <td className="border border-gray-300 px-3 py-2">100 GPM</td>
                      <td className="border border-gray-300 px-3 py-2">10,000,000</td>
                      <td className="border border-gray-300 px-3 py-2">100,000</td>
                      <td className="border border-gray-300 px-3 py-2">1.060×</td>
                      <td className="border border-gray-300 px-3 py-2">11.0×</td>
                      <td className="border border-gray-300 px-3 py-2">1.25× (cap)</td>
                      <td className="border border-gray-300 px-3 py-2 font-bold text-green-700">$0.0363 (Near Elite Ceiling)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                <p className="text-sm text-gray-700">
                  <strong>💡 Insights:</strong> At moderate utility (3M redemptions), price reaches premium artesian tier (~$0.013/oz). At very high utility (10M redemptions), price approaches elite bottled water market (~$0.036/oz). Market arbitrage provides natural ceiling as buyers compare to retail alternatives.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Natural Market Ceiling</h3>
              
              <div className="overflow-x-auto mb-4">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-3 py-2 text-left">Water Source</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Price per Ounce</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Uniqueness Edge</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-green-50">
                      <td className="border border-gray-300 px-3 py-2 font-semibold">G69 Base</td>
                      <td className="border border-gray-300 px-3 py-2">$0.00249</td>
                      <td className="border border-gray-300 px-3 py-2">36% savings vs. utility; granite purity entry</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-3 py-2 font-semibold">G69 High Utility</td>
                      <td className="border border-gray-300 px-3 py-2">$0.013-$0.036</td>
                      <td className="border border-gray-300 px-3 py-2">Premium tier at 3M redemptions; elite tier at 10M; natural arbitrage ceiling</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-gray-300 px-3 py-2">Premium Artesian (Bulk)</td>
                      <td className="border border-gray-300 px-3 py-2">$0.01</td>
                      <td className="border border-gray-300 px-3 py-2">Our TDS/minerals surpass; zero contaminants</td>
                    </tr>
                    <tr className="bg-purple-50">
                      <td className="border border-gray-300 px-3 py-2">Elite Bottled (Voss/Fiji)</td>
                      <td className="border border-gray-300 px-3 py-2">$0.02</td>
                      <td className="border border-gray-300 px-3 py-2">1913 provenance + real-time transparency</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Additional Mechanisms</h3>
              <div className="space-y-3">
                <div className="bg-gray-50 p-4 rounded">
                  <p className="font-semibold text-gray-900 mb-1">Arbitrage & Oracle Bands</p>
                  <p className="text-sm text-gray-700">Self-healing via mint/burn; Jupiter TWAP ±3% throttles divergences.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <p className="font-semibold text-gray-900 mb-1">Adaptive Throttle System</p>
                  <p className="text-sm text-gray-700">State-caps (e.g., 50K tokens near ceiling) + FIFO queue.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <p className="font-semibold text-gray-900 mb-1">Reserve & Liquidity</p>
                  <p className="text-sm text-gray-700">≥30 days coverage; $5M LP seed for slippage-free trades.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <p className="font-semibold text-gray-900 mb-1">Circuit Breaker</p>
                  <p className="text-sm text-gray-700">&gt;3% divergence → Pause + queue.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <p className="font-semibold text-gray-900 mb-1">Transparency Dashboard</p>
                  <p className="text-sm text-gray-700">Live spring metrics—pH/TDS trends, burn proofs, reserve scans.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <p className="font-semibold text-gray-900 mb-1">Independent Attestation</p>
                  <p className="text-sm text-gray-700">Monthly NSF audits; public APIs for isotopic verification.</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Unit Economics Examples</h3>
              <div className="space-y-3">
                <div className="bg-blue-50 p-4 rounded border border-blue-200">
                  <p className="font-semibold text-gray-900 mb-2">Example 1: $100 Purchase</p>
                  <p className="text-sm text-gray-700">
                    → 40,161 tokens; $4.20 fee → Reserves +$95.80.
                  </p>
                </div>
                <div className="bg-red-50 p-4 rounded border border-red-200">
                  <p className="font-semibold text-gray-900 mb-2">Example 2: 10-Gallon Redemption</p>
                  <p className="text-sm text-gray-700">
                    → 1,280 tokens burned; $6.40 value → $6.21 to G69 ops (97%).
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Architecture */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              4. Technical Architecture
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Blockchain: Solana</h3>
              <p className="text-gray-700 leading-relaxed">
                Sub-cent fees honor ounce-scale sanctity.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Simulation Mode</h3>
              <p className="text-gray-700 leading-relaxed">
                Database mirrors on-chain; seamless mainnet lift.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Database</h3>
              <p className="text-gray-700 leading-relaxed">
                PostgreSQL/Drizzle for purity ledgers (spring tests, yields).
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Payments</h3>
              <p className="text-gray-700 leading-relaxed">
                Stripe secures fiat-to-covenant.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Treasury Infrastructure</h3>
              <p className="text-gray-700 leading-relaxed mb-3">
                Automated revenue allocation system with Solana blockchain integration. Real testnet wallet 
                (ATZn2SdypFCyThMjrQNXWbd5v8eqr5VLMEQ6VZ1wGsvs) funded with 2 SOL, ready for mainnet migration.
              </p>
              <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded">
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Security Features:</strong>
                </p>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Atomic database operations prevent race conditions</li>
                  <li>• Admin role-based access control for withdrawals</li>
                  <li>• Complete audit trail with transaction history</li>
                  <li>• Public transparency dashboard at /treasury</li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Verification</h3>
              <p className="text-gray-700 leading-relaxed">
                Internal protocols + third-party labs; our spring's eternal green badge.
              </p>
            </div>

            <div className="bg-purple-50 border-2 border-purple-300 p-5 rounded-lg">
              <h3 className="text-xl font-semibold text-purple-900 mb-3">Water Quality & Uniqueness (Live - Beta)</h3>
              <p className="text-gray-700 leading-relaxed mb-3">
                Our 1913 spring's profile: Granite-filtered effervescence, pH 7.4, TDS 85 ppm, turbidity 0.05 NTU, 
                nil bacteria/heavies. Quarterly isotopic tests trace to prehistoric veins—uniqueness etched in stone.
              </p>
              
              <h4 className="font-bold text-purple-900 mb-2">10-Parameter Protocol (Expanded for Elite Standards)</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• <strong>pH:</strong> 7.2-7.6 (neutral vitality)</li>
                <li>• <strong>Hardness:</strong> 40-60 ppm (silken balance)</li>
                <li>• <strong>Chlorine:</strong> &lt;0.1 ppm (untouched)</li>
                <li>• <strong>TDS:</strong> 50-150 ppm (pure essence)</li>
                <li>• <strong>Turbidity:</strong> &lt;0.1 NTU (crystalline)</li>
                <li>• <strong>Iron/Arsenic/Lead:</strong> &lt;0.01 ppm (pristine)</li>
                <li>• <strong>Bacteria/Nitrates:</strong> Zero detectable</li>
                <li>• <strong>Added:</strong> Effervescence (natural CO₂), Isotopic Age (&gt;10K years)</li>
              </ul>
              
              <p className="text-sm text-gray-700 mt-3">
                <strong>EPA/WHO+:</strong> Exceeds standards; alerts for variances (rare as floods in the ark). 
                Transparency: Full histories at /spring-profile.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Redemption Economics</h3>
              <p className="text-gray-700 leading-relaxed">
                97/3 split; TWAP settlements; T+1 USD from USDC pool.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Spring Management</h3>
              <p className="text-gray-700 leading-relaxed">
                Owner edits flow/minerals; GPM feeds pricing purity premium. UI: Read-only default, Zod-validated saves.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Use Cases */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              5. Use Cases & Market Segments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-gray-700">
              <li>• <strong>Purity Seekers:</strong> Redeem elite spring water for health rituals.</li>
              <li>• <strong>Stewards & Collectors:</strong> Hold tokens as relics of the remnant.</li>
              <li>• <strong>Travelers:</strong> Bottled deliveries evoke Noah's portable ark.</li>
              <li>• <strong>Eco-Advocates:</strong> Zero-waste redemptions from the unpoisoned source.</li>
              <li>• <strong>Traders:</strong> DEX liquidity on scarcity's edge.</li>
            </ul>
          </CardContent>
        </Card>

        {/* Roadmap */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              6. Roadmap
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Q4 2025</h4>
                <p className="text-sm text-gray-700">
                  • Simulation with live spring data; first purity audits<br/>
                  • <strong>Treasury Fund launch with public transparency dashboard</strong><br/>
                  • <strong>Solana testnet wallet integration (2 SOL funded)</strong><br/>
                  • 90/10 automated revenue allocation to treasury
                </p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Q1 2026</h4>
                <p className="text-sm text-gray-700">
                  • Mainnet: On-chain tied to granite yields<br/>
                  • <strong>Treasury wallet migration to Solana mainnet</strong><br/>
                  • Continue treasury accumulation toward first acquisition
                </p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Q2 2026</h4>
                <p className="text-sm text-gray-700">
                  • DEX: Premium pools; NSF elite cert<br/>
                  • <strong>Mountain Spring Well acquisition target ($500K)</strong><br/>
                  • <strong>Expansion to 2-well network with 125 combined GPM</strong>
                </p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Q3-Q4 2026</h4>
                <p className="text-sm text-gray-700">
                  • Global deliveries; governance for spring rites<br/>
                  • <strong>Multi-well network operations and logistics</strong><br/>
                  • <strong>Treasury fund targets additional acquisitions</strong><br/>
                  • Community governance for well acquisition priorities
                </p>
              </div>
              <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 mt-4">
                <p className="text-sm text-gray-700">
                  <strong>Treasury-Driven Expansion:</strong> Each well acquisition expands G69's capacity, 
                  geographic diversity, and covenant reach. The treasury fund ensures transparent, community-verifiable 
                  progress toward becoming a multi-well network while maintaining uncompromising purity standards.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Disclosures */}
        <Card className="mb-8 shadow-lg border-2 border-yellow-300 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              7. Risk Disclosures
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-700">
            <p><strong>Market Volatility:</strong> Token prices fluctuate; speculative losses possible.</p>
            <p><strong>Regulatory:</strong> Jurisdictional limits may restrict access.</p>
            <p><strong>Liquidity:</strong> DEX pools require depth; early trading may have high slippage.</p>
            <p><strong>Redemption Limits:</strong> Physical delivery subject to capacity and location.</p>
            <p><strong>Purity Risk:</strong> Spring variances (e.g., seismic) may affect yields; diversified testing mitigates.</p>
            <p><strong>No Guarantees:</strong> RWA utility is operational, not ironclad.</p>
          </CardContent>
        </Card>

        {/* Token Allocation */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              8. Token Allocation & Revenue Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              On-demand mints from spring-backed demand; 4.2% platform fee on purchases flows automatically 
              through the treasury allocation system. No pre-mine—purity from the source alone.
            </p>
            
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-300 p-5 rounded-lg">
              <h4 className="font-bold text-blue-900 mb-3">90/10 Treasury Allocation Model</h4>
              <p className="text-gray-700 leading-relaxed mb-4">
                Every token purchase triggers an automatic revenue split, ensuring transparent, verifiable 
                allocation of platform fees toward network expansion and operational excellence.
              </p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      90%
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">Treasury Fund</p>
                      <p className="text-xs text-gray-600">Well Acquisition</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">
                    Dedicated exclusively to acquiring additional pristine wells, expanding the G69 
                    network's capacity and diversifying sources of covenant-grade water.
                  </p>
                </div>
                
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      10%
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">Operating Expenses</p>
                      <p className="text-xs text-gray-600">Platform Ops</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">
                    Allocated to platform maintenance, testing protocols, infrastructure costs, and 
                    community stewardship operations.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Treasury Fund */}
        <Card className="mb-8 shadow-lg border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 to-blue-50">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              8a. Treasury Fund: Covenant of Expansion
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-gray-700 leading-relaxed text-lg">
              The Treasury Fund represents G69's commitment to expanding access to pristine water sources 
              beyond our Genesis Well. Operating with complete transparency and community oversight, the 
              treasury accumulates 90% of all platform revenue to systematically acquire additional 
              covenant-grade artesian wells.
            </p>

            <div className="bg-white p-5 rounded-lg border-2 border-indigo-200">
              <h4 className="font-bold text-indigo-900 mb-3 text-lg">Automated Revenue Flow</h4>
              <p className="text-gray-700 leading-relaxed mb-4">
                Treasury deposits occur automatically and atomically with every token purchase:
              </p>
              
              <div className="bg-gray-50 p-4 rounded border border-gray-200 font-mono text-sm mb-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">User Purchase:</span>
                    <span className="text-gray-900 font-semibold">$100.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Platform Fee (4.2%):</span>
                    <span className="text-gray-900 font-semibold">$4.20</span>
                  </div>
                  <div className="border-t border-gray-300 my-2"></div>
                  <div className="flex justify-between text-blue-700">
                    <span>→ Treasury Fund (90%):</span>
                    <span className="font-bold">$3.78</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>→ Operating (10%):</span>
                    <span className="font-semibold">$0.42</span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 italic">
                All allocations are recorded in the database with complete audit trails. Every deposit 
                includes transaction timestamp, source tracking, and running balance snapshots.
              </p>
            </div>

            <div className="bg-purple-50 border-l-4 border-purple-500 p-5">
              <h4 className="font-bold text-purple-900 mb-3">Treasury Wallet Infrastructure</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900 mb-1">Blockchain Integration</p>
                  <p className="text-sm text-gray-700">
                    <strong>Solana Testnet Wallet:</strong> ATZn2SdypFCyThMjrQNXWbd5v8eqr5VLMEQ6VZ1wGsvs
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Real Solana testnet wallet with 2 SOL, ready for mainnet migration. Currently operating 
                    in hybrid mode with database tracking.
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-semibold text-gray-900 mb-1">Security Architecture</p>
                  <p className="text-sm text-gray-700">
                    • <strong>Atomic operations:</strong> Database-level arithmetic prevents race conditions<br/>
                    • <strong>Overdraft protection:</strong> Built into SQL UPDATE WHERE clauses<br/>
                    • <strong>Admin authorization:</strong> Role-based access control for withdrawals<br/>
                    • <strong>Complete audit trail:</strong> Every transaction permanently recorded
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border-2 border-green-300 p-5 rounded-lg">
              <h4 className="font-bold text-green-900 mb-3 text-lg">Well Acquisition Process</h4>
              <p className="text-gray-700 leading-relaxed mb-4">
                Treasury funds accumulate toward specific, vetted well acquisition targets. Each acquisition 
                is governed by strict criteria ensuring covenant-grade purity and sustainable yields.
              </p>
              
              <div className="bg-white p-4 rounded border border-green-200 mb-4">
                <p className="font-semibold text-gray-900 mb-2">Current Target: Mountain Spring Well</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Acquisition Price:</span>
                    <span className="font-semibold text-gray-900">$500,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expected Yield:</span>
                    <span className="font-semibold text-gray-900">75 GPM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Purity Profile:</span>
                    <span className="font-semibold text-gray-900">Granite-filtered, pH 7.3</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-semibold text-gray-900">White Mountains, NH</span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-700">
                <strong>Acquisition Authorization:</strong> Admin-controlled endpoint with role-based access. 
                Only authorized administrators can execute well purchases, ensuring governance and preventing 
                unauthorized treasury access.
              </p>
            </div>

            <div className="bg-blue-50 border-2 border-blue-300 p-5 rounded-lg">
              <h4 className="font-bold text-blue-900 mb-3 text-lg">Public Transparency Dashboard</h4>
              <p className="text-gray-700 leading-relaxed mb-4">
                Full treasury transparency is available to all users (no login required) at <strong>/treasury</strong>. 
                The dashboard provides real-time visibility into:
              </p>
              
              <ul className="space-y-2 text-sm text-gray-700 mb-4">
                <li>• <strong>Current Balance:</strong> Live treasury fund balance with precision tracking</li>
                <li>• <strong>Total Deposits:</strong> Lifetime revenue allocation to treasury</li>
                <li>• <strong>Revenue Split Visualization:</strong> Interactive charts showing 90/10 distribution</li>
                <li>• <strong>Acquisition Progress:</strong> Real-time progress toward next well target</li>
                <li>• <strong>Transaction History:</strong> Complete timeline of all deposits and withdrawals</li>
                <li>• <strong>Well Acquisitions:</strong> Showcase of purchased wells with details and provenance</li>
              </ul>

              <p className="text-sm text-gray-600 italic">
                This level of transparency ensures the G69 community can verify treasury operations, track 
                progress toward expansion goals, and hold stewards accountable to the covenant.
              </p>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4">
              <p className="text-sm text-gray-700">
                <strong>⚡ Vision:</strong> The Treasury Fund transforms G69 from a single-well operator into 
                a growing network of covenant-grade sources. As the treasury reaches acquisition milestones, 
                the platform expands its capacity, geographic diversity, and resilience—all while maintaining 
                the uncompromising purity standards that define the Genesis covenant.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Redemption Payout */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              9. Redemption Payout & Funds Flow
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">
              Spring → Mint → Trade → Redeem/Burn → 97% to G69 guardianship. USDC reserves ensure T+1 fiat flow; 
              TWAP anchors to purity value.
            </p>
          </CardContent>
        </Card>

        {/* Governance */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              10. Governance Model
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">
              Token-weighted votes on spring protocols (e.g., testing cadences); progressive to full covenant council.
            </p>
          </CardContent>
        </Card>

        {/* Regulatory */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              11. Regulatory & Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">
              G69 operates as a utility token representing "digital deed to granite purity." Compliance with local 
              water rights and blockchain regulations is maintained. Users are responsible for understanding their 
              jurisdiction's restrictions.
            </p>
          </CardContent>
        </Card>

        {/* Conclusion */}
        <Card className="mb-8 shadow-lg border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              12. Conclusion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed text-lg">
              Genesis6:9 is the ark of aquifers: a token forged in 1913 granite, stewarding water that whispers 
              of Noah's spared generations—<strong>pure, unique, eternal</strong>. From simulation to Solana, 
              we bridge myth to market, sip to scarcity. <em>Drink the remnant; burn the covenant.</em>
            </p>
            <p className="text-gray-600 text-sm mt-4 italic">
              For communion, visit our spring or oracle the team.
            </p>
          </CardContent>
        </Card>

        {/* Legal Disclaimer */}
        <Card className="mb-8 shadow-lg border-2 border-red-300 bg-red-50">
          <CardHeader>
            <Button
              variant="ghost"
              className="w-full flex justify-between items-center p-0 hover:bg-transparent"
              onClick={() => setIsLegalExplainerOpen(!isLegalExplainerOpen)}
              data-testid="button-toggle-disclaimer"
            >
              <CardTitle className="text-xl font-bold text-red-900">
                ⚠️ IMPORTANT DISCLAIMER
              </CardTitle>
              {isLegalExplainerOpen ? <ChevronUp className="text-red-900" /> : <ChevronDown className="text-red-900" />}
            </Button>
          </CardHeader>
          {isLegalExplainerOpen && (
            <CardContent className="space-y-3 text-sm text-gray-700">
              <p>
                <strong>Not Financial Advice:</strong> This document is for informational purposes only and does not constitute 
                financial, investment, legal, or tax advice. Consult qualified professionals before making investment decisions.
              </p>
              <p>
                <strong>Speculative Nature:</strong> G69 tokens are highly speculative digital assets with significant risk of 
                total loss. Token prices may be volatile and subject to market manipulation.
              </p>
              <p>
                <strong>No Guarantees:</strong> Redemption utility, network expansion, and feature development are subject to 
                operational constraints, regulatory approval, and market conditions. G69 makes no guarantees regarding future 
                performance, liquidity, or availability.
              </p>
              <p>
                <strong>Regulatory Risk:</strong> Blockchain regulations vary by jurisdiction and are subject to change. 
                Participation may be restricted or prohibited in certain regions.
              </p>
              <p>
                <strong>Water Rights:</strong> Token ownership does not convey legal ownership of physical water sources, land, 
                or infrastructure. Redemption represents a utility claim subject to availability and operational capacity.
              </p>
              <p>
                <strong>Early Stage:</strong> G69 is in beta/simulation mode. Features described as "planned" or "vision" 
                may not be implemented as described or at all.
              </p>
              <p>
                <strong>Do Your Own Research:</strong> Participants should independently verify all claims, conduct due diligence, 
                and assess risks before participating.
              </p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
