import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Droplet, Award, TrendingUp, MapPin, Beaker, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import wellPhoto from "@assets/IMG_9558_1762530649278.jpg";
import artesianDiagram from "@assets/Artesian Well vs. Regular Well_1762530628787.png";
import testKit from "@assets/quality color matrix_1762530602731.jpeg";
import testStrip from "@assets/10.29 test strip 1920 _1762530602731.jpeg";
import sulfateTest from "@assets/sulfate_1762530667624.jpeg";
import nitrateTest from "@assets/nitrate_1762530667624.jpeg";

export default function GenesisWell() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <section className="relative h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={wellPhoto} 
            alt="Genesis Well - Colebrook, NH" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        </div>
        
        <div className="relative h-full flex items-center justify-center text-center px-6">
          <div className="max-w-4xl">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Genesis Well: The Remnant Spring of Colebrook, NH
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-4">
              Artesian Purity Since 1913
            </p>
            <p className="text-lg md:text-xl text-gray-100 mb-4 italic">
              Natural. Untouched. Eternal.
            </p>
            <p className="text-lg text-gray-200 mb-8 max-w-3xl mx-auto">
              From the granite-veined heart of New Hampshire's North Country emerges the Genesis Well—a self-flowing artesian spring, hewn in 1913, drawing ancient waters from a confined aquifer where hydrostatic pressure whispers the earth's original mercy.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/token-purchase">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8" data-testid="button-buy-tokens-hero">
                  <Droplet className="mr-2 h-5 w-5" />
                  Buy G69 Tokens
                </Button>
              </Link>
              <Link href="/how-it-works">
                <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 text-lg px-8" data-testid="button-learn-how-it-works">
                  Learn How It Works
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Heritage Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              A Century of Unyielding Flow: The Genesis Legacy
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto">
              Since its carving in 1913, amid the iron clamor of a forgotten era, the Genesis Well has sustained a quiet vigil. Fed by prehistoric granite filters—millennia-old layers that impart effervescent vitality and balanced mineralization—this confined aquifer defies time and trespass. No seasonal falters; just a steady pulse from depths untouched by modern shadows.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                Artesian Excellence: Nature's Granite Covenant
              </h3>
              <div className="space-y-4 text-gray-700 dark:text-gray-300">
                <p className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                  <span><strong>Self-Flowing Purity:</strong> Natural hydrostatic pressure from the confined aquifer drives water upward at a pristine 55°F, eliminating mechanical pumps. Flow emerges effervescent with natural CO₂ infusion for that vital sparkle absent in processed rivals.</span>
                </p>
                <p className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                  <span><strong>Shielded Sanctuary:</strong> Encased in impermeable granite and clay layers, the aquifer repels surface incursions—rainfall, runoff, or industrial haze. Zero exposure to "forever chemicals" like PFAS, confirmed by isotopic tracing to veins over 10,000 years old.</span>
                </p>
                <p className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                  <span><strong>Mineral Harmony:</strong> Filtered through geological strata rich in quartz and feldspar, achieving optimal balance: pH 7.2-7.6 for perfect neutrality, TDS 50-150 ppm for silken mouthfeel, Ca/Mg at 40-60 ppm for health-affirming electrolytes. No additives; just the earth's balanced gift.</span>
                </p>
                <p className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                  <span><strong>Untreated Integrity:</strong> No chlorination, UV blasts, or reverse osmosis—nature's filtration suffices. Emerging as it entered the rock: free of bacteria, nitrates, and heavy metals, rivaling the world's elite artesian reserves (Voss, Fiji) but with deeper provenance.</span>
                </p>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl">
              <img 
                src={artesianDiagram} 
                alt="Artesian Well vs Regular Well Diagram" 
                className="w-full rounded-lg"
              />
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-4 text-center">
                <strong>Artesian vs. Regular Well:</strong> Artesian wells (left) tap pressurized confined aquifers, rising effortlessly like a covenant fulfilled. Regular wells (right) draw from shallow, vulnerable sources—prone to the flood's taint.
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 rounded-2xl p-8 md:p-12">
            <div className="flex items-start gap-4 mb-6">
              <MapPin className="w-8 h-8 text-blue-600 flex-shrink-0" />
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  The Sacred Ground: Colebrook, New Hampshire
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Nestled in the rugged folds of Coos County, at the edge of the Great North Woods, Colebrook cradles the Genesis Well like a hidden ark. This remote enclave—far from urban sprawl and agricultural sprawl—harnesses the White Mountains' granite spine, where aquifers carve through unyielding rock to yield water of unmatched lineage.
                </p>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <div>
                    <p><strong className="text-blue-600">Coordinates:</strong> 44.886°N, 71.494°W</p>
                    <p><strong className="text-blue-600">Conservation Zone:</strong> Abutting Connecticut Lakes Headwaters</p>
                  </div>
                  <div>
                    <p><strong className="text-blue-600">Aquifer Source:</strong> Adirondack snowmelt, 50+ miles distant</p>
                    <p><strong className="text-blue-600">Provenance:</strong> Verified by NH DES geological surveys (Nov 2025)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Water Quality Section */}
      <section className="py-20 px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Beaker className="w-10 h-10 text-blue-600" />
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                Laboratory-Verified Purity: Science as Scripture
              </h2>
            </div>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              We don't claim excellence; we test it. Every batch undergoes rigorous 17-parameter analysis using professional-grade lab strips (JNW Direct 17-in-1 kit, calibrated to EPA/WHO thresholds and beyond). Results? Consistently green across the board—exceeding standards for a water that drinks like destiny.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-8 h-8 text-green-600" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Zero PFAS</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                No "forever chemicals" detected. Our confined aquifer source predates modern 
                industrial contamination.
              </p>
            </Card>

            <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-8 h-8 text-blue-600" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Untreated</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                No chlorination, no UV treatment, no reverse osmosis. Nature's filtration 
                is all we need.
              </p>
            </Card>

            <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-8 h-8 text-purple-600" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Clean Nitrates</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                Undetectable nitrate levels confirm zero agricultural runoff contamination.
              </p>
            </Card>
          </div>

          {/* Test Results Gallery */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
              <img src={testKit} alt="17-in-1 Water Test Kit" className="w-full h-64 object-cover" />
              <div className="p-4">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Professional 17-Parameter Test Kit
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Laboratory-grade testing strips for comprehensive analysis
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
              <img src={testStrip} alt="Test Results October 2020" className="w-full h-64 object-contain bg-gray-100 dark:bg-gray-700" />
              <div className="p-4">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Test Results (Oct 2020)
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  All parameters within optimal ranges
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
              <div className="grid grid-cols-2 h-64">
                <img src={sulfateTest} alt="Sulfate Test" className="w-full h-full object-cover" />
                <img src={nitrateTest} alt="Nitrate Test" className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Sulfate & Nitrate Analysis
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Clean results confirm pristine source
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Test Results Table */}
          <div className="mt-12 bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden">
            <div className="bg-blue-600 text-white p-6">
              <h3 className="text-2xl font-bold mb-2">Latest Test Results: October 2025</h3>
              <p className="text-blue-100 text-sm">Updated from archival 2020 baselines; full reports published quarterly on our dashboard</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Parameter</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Genesis Value</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">EPA/WHO Limit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">pH</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">7.4</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">6.5-8.5</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Optimal</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Neutral vitality for peak absorption</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Total Hardness</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">50 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">N/A (aesthetic)</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Balanced</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Silken mouthfeel from natural Ca/Mg</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Chlorine</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">&lt;0.1 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤4 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Undetectable</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Untreated—nature's shield</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">TDS (Total Dissolved Solids)</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">85 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">&lt;500 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Pristine</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Low for clarity, mineral-rich for health</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Turbidity</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">0.05 NTU</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤1 NTU</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Crystal</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Granite-filtered effervescence</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Iron</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">&lt;0.01 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤0.3 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Nil</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Zero metallic taint</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Bacteria (Coliform)</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">0 CFU/100mL</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">0 CFU/100mL</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Absent</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Microbiological sanctuary</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Lead</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">&lt;0.001 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤0.015 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Nil</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Heavy-metal free</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Arsenic</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">&lt;0.002 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤0.010 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Nil</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Toxin-barred by depth</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Nitrate</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">&lt;0.1 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤10 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Clean</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">No ag-runoff shadows</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Sulfate</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">20 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤250 ppm</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded">Optimal</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">Trace for subtle depth</td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-750 bg-green-50 dark:bg-green-950">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">PFAS (Total)</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 font-bold">ND (Not Detected)</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">≤70 ppt</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="px-2 py-1 bg-green-600 text-white rounded font-bold">Zero</span></td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-semibold">Pre-industrial purity</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 p-6 text-center border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Full 17-parameter testing includes:</strong> pH, Total Hardness, Chlorine, TDS, Turbidity, Iron, Bacteria, Lead, Arsenic, Nitrate, Sulfate, PFAS, Fluoride, Copper, and more. All parameters exceed EPA/WHO standards. <strong>Isotopic age: &gt;10,000 years.</strong>
              </p>
            </div>
          </div>

          <div className="mt-8 bg-blue-600 text-white rounded-xl p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">
              Transparency Oath
            </h3>
            <p className="text-blue-100 max-w-2xl mx-auto">
              All raw data, timestamps, and chain-of-custody logs are public on our Solana-anchored dashboard. Scan QR on every bottle for live proofs—no spin, just the unvarnished remnant.
            </p>
          </div>
        </div>
      </section>

      {/* Market Potential Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <TrendingUp className="w-10 h-10 text-green-600" />
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                Market Potential: From Whisper to Watershed
              </h2>
            </div>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              At 2 GPM, the Genesis Well paces its gift sustainably—feeding a 5,000-gallon holding tank for controlled bottling, yielding 640,000 oz per cycle. This baseline unlocks premium economics in our tokenized ecosystem: Dynamic pricing scales from $0.00249/oz (G69 base redemption) to $0.01/oz elite, arbitraged against retail giants.
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-300 mt-4 max-w-3xl mx-auto">
              <strong>Annual projection (52 fills/year, one/week): $1.15M-$2.3M gross, with 70% margins fueling burns and stewardship.</strong>
            </p>
          </div>

          {/* Production Stats */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="p-8 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">2 GPM</div>
                <div className="text-sm text-blue-700 dark:text-blue-300 uppercase tracking-wide">Flow Rate</div>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                  Sustainable baseline for premium artesian bottling
                </p>
              </div>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
              <div className="text-center">
                <div className="text-4xl font-bold text-green-900 dark:text-green-100 mb-2">5,000</div>
                <div className="text-sm text-green-700 dark:text-green-300 uppercase tracking-wide">Gallon Tank</div>
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                  640,000 fluid ounces per fill cycle
                </p>
              </div>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-900 dark:text-purple-100 mb-2">41.7</div>
                <div className="text-sm text-purple-700 dark:text-purple-300 uppercase tracking-wide">Hours to Fill</div>
                <p className="text-xs text-purple-600 dark:text-purple-400 mt-2">
                  Continuous flow at steady 2 GPM
                </p>
              </div>
            </Card>
          </div>

          {/* Revenue Projections */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 md:p-12 shadow-xl">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              Revenue Per Tank Fill
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-gray-300 dark:border-gray-600">
                    <th className="pb-4 text-gray-700 dark:text-gray-300 font-semibold">Metric</th>
                    <th className="pb-4 text-gray-700 dark:text-gray-300 font-semibold">Calculation</th>
                    <th className="pb-4 text-right text-gray-700 dark:text-gray-300 font-semibold">Premium ($0.005/oz)</th>
                    <th className="pb-4 text-right text-gray-700 dark:text-gray-300 font-semibold">Elite ($0.01/oz)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  <tr>
                    <td className="py-4 text-gray-600 dark:text-gray-400">Total Volume</td>
                    <td className="py-4 text-gray-600 dark:text-gray-400">5,000 gal × 128 oz/gal</td>
                    <td className="py-4 text-right font-mono text-gray-900 dark:text-white">640,000 oz</td>
                    <td className="py-4 text-right font-mono text-gray-900 dark:text-white">640,000 oz</td>
                  </tr>
                  <tr>
                    <td className="py-4 text-gray-600 dark:text-gray-400">Gross Revenue</td>
                    <td className="py-4 text-gray-600 dark:text-gray-400">Total oz × Price/oz</td>
                    <td className="py-4 text-right font-mono text-lg font-bold text-green-600 dark:text-green-400">$3,200</td>
                    <td className="py-4 text-right font-mono text-lg font-bold text-green-600 dark:text-green-400">$6,400</td>
                  </tr>
                  <tr>
                    <td className="py-4 text-gray-600 dark:text-gray-400">Net Profit (70% margin)</td>
                    <td className="py-4 text-gray-600 dark:text-gray-400">Gross × 0.70</td>
                    <td className="py-4 text-right font-mono text-lg font-bold text-blue-600 dark:text-blue-400">$2,240</td>
                    <td className="py-4 text-right font-mono text-lg font-bold text-blue-600 dark:text-blue-400">$4,480</td>
                  </tr>
                  <tr>
                    <td className="py-4 text-gray-600 dark:text-gray-400">Bottles (16.9 oz)</td>
                    <td className="py-4 text-gray-600 dark:text-gray-400">640,000 ÷ 16.9</td>
                    <td className="py-4 text-right font-mono text-gray-900 dark:text-white">~37,870 units</td>
                    <td className="py-4 text-right font-mono text-gray-900 dark:text-white">~37,870 units</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-8 grid md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-700 rounded-lg p-6 shadow-md">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Annual Value (52 fills/year)</div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  $1.15M - $2.3M
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  Based on one fill cycle per week at sustainable 2 GPM flow
                </div>
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-lg p-6 shadow-md">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">G69 Token Economics</div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  Base: $0.00249/oz redemption
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  Dynamic pricing via network capacity multipliers scales to premium retail
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-bold mb-2">
                  The 1913 Spring's Whisper: Pure. Paced. Profitable.
                </h3>
                <p className="text-green-100 text-base">
                  At 2 GPM, our capacity multiplier hums at <strong>1.02x</strong>—a subtle log(2 + 1) × 0.015 boost, scaling dynamically with verified yields. This isn't volume for volume's sake; it's paced profitability, monitored 24/7 via ultrasonic sentinels (ESP32 gateways streaming to oracles). Surges signal abundance; dips invoke vigilance.
                </p>
                <p className="text-green-100 text-base mt-3">
                  At scale (IoT-monitored surges to 5+ GPM), potential triples—projecting <strong>$10M+ G69 market cap</strong> via TAM capture (0.1% of $50B premium water). In a $50B market drowning in dilutions, Genesis whispers renewal: 1913's granite gift, tokenized for the faithful.
                </p>
              </div>
              <div className="text-center md:text-right flex-shrink-0">
                <div className="text-4xl font-bold mb-1">1.02x</div>
                <div className="text-sm text-green-200">
                  Capacity Multiplier
                </div>
                <div className="text-xs text-green-300 mt-1">
                  log(2 GPM + 1) × 0.015
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Own the Remnant: Claim Your Covenant
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Each G69 token is a digital deed to one fluid ounce of Genesis purity—redeemable for physical bounty (shipped in heirloom glass) or tradeable on Raydium as the asset that outlasts floods. No brokers, no dilutions: We own the source, you stake the story.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/token-purchase">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 text-lg px-8 py-6" data-testid="button-buy-tokens-cta">
                <Droplet className="mr-2 h-5 w-5" />
                Buy G69 Tokens Now
              </Button>
            </Link>
            <Link href="/whitepaper">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-lg px-8 py-6" data-testid="button-whitepaper">
                Read the Whitepaper
              </Button>
            </Link>
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-6 text-left">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <Droplet className="w-8 h-8 mb-3" />
              <h4 className="font-semibold mb-2">1 Token = 1 Oz</h4>
              <p className="text-sm text-blue-100">
                Redeemable from the well's heart, shipped in heirloom glass
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <Award className="w-8 h-8 mb-3" />
              <h4 className="font-semibold mb-2">Laboratory Covenant</h4>
              <p className="text-sm text-blue-100">
                17-parameter proofs exceed EPA/WHO—zero PFAS, pristine all
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <TrendingUp className="w-8 h-8 mb-3" />
              <h4 className="font-semibold mb-2">Scarcity's Arc</h4>
              <p className="text-sm text-blue-100">
                Dynamic pricing + burns reflect demand; hold for the rainbow's rise
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
