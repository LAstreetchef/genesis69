import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import NavigationHeader from "@/components/navigation-header";
import landscapeImage from "@assets/waterwell_1760102273185.jpg";

export default function WellOwnerSignup() {
  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      
      {/* Hero Section with Landscape Background */}
      <div 
        className="relative bg-cover bg-center py-16"
        style={{ backgroundImage: `url(${landscapeImage})` }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            💧 Pure Water. Pure Walk.
          </h1>
          <h2 className="text-2xl md:text-3xl mb-6 text-green-200">
            Water-Backed RWA Token Network
          </h2>
          <p className="text-xl md:text-2xl text-yellow-200 font-semibold mb-6 max-w-3xl mx-auto">
            Water begins as judgment (Genesis 6:17)
          </p>
          <p className="text-lg md:text-xl max-w-3xl mx-auto">
            Join the network where your well provides redemption services. Earn revenue when token holders redeem water at your location.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Why Now Section */}
        <Card className="bg-yellow-50 border-2 border-yellow-400 shadow-lg mb-12">
          <CardContent className="p-8">
            <h3 className="text-3xl font-bold text-center mb-4 text-gray-900">
              ⛪ Faithful Stewardship in Uncertain Times
            </h3>
            <p className="text-center text-gray-600 mb-8 italic">
              "Like Noah, we're called to be righteous stewards of what God has given us"
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className="text-5xl mb-3">🌵</div>
                <h4 className="font-bold text-lg mb-2">Droughts Increasing</h4>
                <p className="text-gray-700">Your well is a blessing to share when water grows scarce</p>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-3">🤝</div>
                <h4 className="font-bold text-lg mb-2">Serve & Earn</h4>
                <p className="text-gray-700">Help neighbors access clean water while earning from redemptions</p>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-3">🙏</div>
                <h4 className="font-bold text-lg mb-2">Walk Faithfully</h4>
                <p className="text-gray-700">Built by farmers who believe in integrity and community</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How Token Redemptions Work */}
        <Card className="bg-blue-50 border-2 border-blue-400 shadow-lg mb-12">
          <CardContent className="p-8">
            <h3 className="text-3xl font-bold text-center mb-4 text-gray-900">
              📈 How Wells Drive Network: Redemption Services
            </h3>
            <p className="text-center text-gray-600 mb-8 text-lg">
              Your well joins a water-backed RWA token network providing physical redemption services
            </p>
            
            <div className="bg-white rounded-lg p-6 mb-8">
              <h4 className="text-xl font-bold mb-4 text-center">How the Network Functions:</h4>
              <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                <div className="text-center flex-1">
                  <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">1</div>
                  <h5 className="font-bold mb-2">Your Well Joins Network</h5>
                  <p className="text-sm text-gray-600">Each verified well adds to the redemption network coverage</p>
                </div>
                <div className="text-3xl text-gray-400">→</div>
                <div className="text-center flex-1">
                  <div className="bg-green-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">2</div>
                  <h5 className="font-bold mb-2">Token Holders Buy G69</h5>
                  <p className="text-sm text-gray-600">Users purchase tokens for water redemption or market trading</p>
                </div>
                <div className="text-3xl text-gray-400">→</div>
                <div className="text-center flex-1">
                  <div className="bg-purple-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">3</div>
                  <h5 className="font-bold mb-2">Redemptions Earn Revenue</h5>
                  <p className="text-sm text-gray-600">When tokens are redeemed at your well, you earn 97% of value</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 max-w-md mx-auto">
              <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg p-6 text-center">
                <div className="text-5xl font-bold mb-2">$0.00249</div>
                <div className="text-lg mb-2">Base Token Price</div>
                <p className="text-sm text-blue-100">~36% savings vs retail water ($0.50/gal = $0.0039/oz) through prepayment</p>
              </div>
            </div>

            <div className="mt-8 bg-yellow-100 border-l-4 border-yellow-500 p-4">
              <h5 className="font-bold mb-2 text-gray-900">💡 Redemption Revenue Example</h5>
              <p className="text-gray-700">
                When someone redeems 100,000 tokens at your well at current market price of $0.005/token (total value $500), 
                you receive $485 (97% share) via automated payout system. 
                <strong>Revenue scales with redemption volume at your location.</strong>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Network Growth Phases */}
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-8">
            💰 📊 Network Expansion Phases
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold mb-2">Early Network (10-20 Wells)</div>
                <div className="text-4xl font-bold text-blue-600 mb-2">Launch</div>
                <div className="text-gray-600">Initial setup phase</div>
                <div className="mt-2 text-sm text-gray-500">Community verification & testing</div>
              </CardContent>
            </Card>
            <Card className="bg-green-50 border-2 border-green-500 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold mb-2">Growing Network (50+ Wells)</div>
                <div className="text-4xl font-bold text-green-600 mb-2">Expansion</div>
                <div className="text-gray-600">Regional coverage</div>
                <div className="mt-2 text-sm text-green-700">Quality testing & redemptions active</div>
                <div className="mt-3 text-sm font-bold text-green-700">⭐ GROWTH PHASE</div>
              </CardContent>
            </Card>
            <Card className="bg-purple-50 border-2 border-purple-500 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold mb-2">Mature Network (100+ Wells)</div>
                <div className="text-4xl font-bold text-purple-600 mb-2">DEX Trading</div>
                <div className="text-gray-600">Market liquidity</div>
                <div className="mt-2 text-sm text-purple-500">Secondary market access (Q2 2026)</div>
              </CardContent>
            </Card>
          </div>
          <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 text-left max-w-3xl mx-auto">
            <p className="text-sm text-gray-700">
              <strong>Redemption Revenue Example:</strong> When 100,000 tokens are redeemed at your well at current market price of $0.005/token 
              (total value $500), you receive $485 (97% share). Revenue scales with redemption volume at your location. 
              Wells in high-traffic areas benefit from increased redemption activity.
            </p>
          </div>
        </div>

        {/* 3 Simple Steps */}
        <Card className="bg-white shadow-lg mb-12">
          <CardContent className="p-8">
            <h3 className="text-3xl font-bold text-center text-gray-900 mb-10">
              ✅ 3 Simple Steps to Join Network
            </h3>
            
            <div className="space-y-8">
              {/* Step 1 */}
              <div className="flex items-start">
                <div className="bg-facebook-blue text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0">1</div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold mb-2">Register Your Well (5 Minutes)</h4>
                  <p className="text-gray-600">Tell us about your well - location, flow rate, and water quality. Simple questions, no complicated paperwork.</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start">
                <div className="bg-green-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0">2</div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold mb-2">Get Community Verified (1-2 Weeks)</h4>
                  <p className="text-gray-600">Other well owners verify your well is legitimate. Farmers helping farmers - no corporate bureaucracy.</p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start">
                <div className="bg-purple-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0">3</div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold mb-2">Earn from Redemptions</h4>
                  <p className="text-gray-600">Once verified, you receive 97% of redemption value when token holders collect water at your well. Revenue scales with redemption volume at your location.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Real Numbers */}
        <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg mb-12">
          <CardContent className="p-8">
            <h3 className="text-3xl font-bold text-center mb-8">📊 Speculative RWA Token Economics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-4xl font-bold mb-2">$0.00249</div>
                <div className="text-lg">starting token price (~36% discount vs retail water through prepayment)</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">45x</div>
                <div className="text-lg">appreciation potential to premium pricing</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">$0</div>
                <div className="text-lg">upfront cost to join network</div>
              </div>
            </div>
            <div className="mt-6 bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm text-center">
                Wells drive network value through scarcity (token burns) and utility. You receive 97% of redemption fees 
                while benefiting from overall token price appreciation as the network grows.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Trust & Safety */}
        <Card className="bg-blue-50 border-2 border-blue-300 shadow-lg mb-12">
          <CardContent className="p-8">
            <h3 className="text-3xl font-bold text-center mb-4 text-gray-900">
              🛡️ Righteous. Blameless. Transparent.
            </h3>
            <p className="text-center text-gray-600 mb-8 italic">
              "Built on integrity - the way things ought to be"
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🔒</div>
                <h4 className="font-bold text-lg mb-2">Secure & Honest</h4>
                <p className="text-gray-700">Bank-level protection for your account and information</p>
              </div>
              <div className="text-center">
                <div className="bg-green-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">👥</div>
                <h4 className="font-bold text-lg mb-2">Farmer to Farmer</h4>
                <p className="text-gray-700">Community verified. No corporate middlemen taking your profits.</p>
              </div>
              <div className="text-center">
                <div className="bg-purple-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">💎</div>
                <h4 className="font-bold text-lg mb-2">Walk with Integrity</h4>
                <p className="text-gray-700">Full transparency. See every transaction. No fine print.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Final CTA */}
        <Card className="bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg">
          <CardContent className="p-12 text-center">
            <h3 className="text-4xl font-bold mb-4">Walk Faithfully. Grow Together.</h3>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Join fellow well owners who walk with God and serve their communities. 
              Free to join, 5 minutes to register. Participate in network growth with 45x appreciation potential.
            </p>
            <Button 
              onClick={() => window.location.href = '/auth'}
              className="bg-white text-green-600 hover:bg-gray-100 text-2xl px-12 py-6 font-bold mb-6"
              data-testid="button-signup-main"
            >
              🙏 Join Genesis 6:9 Today
            </Button>
            <p className="text-sm text-blue-100 mt-4 italic">
              "Stewarding purity, one drop at a time"
            </p>
            <p className="text-sm text-blue-100 mt-2">
              Questions? Call (603) 555-WELL or email hello@genesis69.com
            </p>
          </CardContent>
        </Card>

        {/* Social Proof Footer */}
        <div className="text-center mt-12 text-gray-600">
          <p className="text-lg mb-2">
            <strong>Genesis 6:9</strong> - Pure Water. Pure Walk.
          </p>
          <p className="text-sm italic">
            Started by a farmer in Colebrook, New Hampshire. Built for rural communities who believe in honest work, clean water, and helping neighbors.
          </p>
        </div>
      </div>
    </div>
  );
}
