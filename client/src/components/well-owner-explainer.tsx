import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Info, CheckCircle2, Clock, DollarSign, Shield, TrendingUp, Droplet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function WellOwnerExplainer() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button 
          className="flex flex-col items-center gap-2 focus:outline-none focus:ring-2 focus:ring-facebook-blue focus:ring-offset-2 rounded-lg p-2 -m-2 group"
          data-testid="button-well-explainer"
          aria-label="How It Works"
        >
          <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 group animate-pulse-slow">
            {/* Glossy highlight effect */}
            <div className="absolute top-2 left-3 w-6 h-6 bg-white/30 rounded-full blur-sm"></div>
            
            {/* Ripple effect */}
            <div className="absolute inset-0 rounded-full bg-blue-400/20 animate-ripple"></div>
            
            {/* Icon */}
            <div className="relative z-10 flex items-center justify-center h-full text-white">
              <Droplet className="w-7 h-7 drop-shadow-lg" />
            </div>
          </div>
          <span className="text-sm font-medium text-gray-700 group-hover:text-facebook-blue transition-colors">
            How It Works
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center">
            <Droplet className="w-6 h-6 mr-2 text-facebook-blue" />
            Your Well's Journey: From Registration to Payouts
          </DialogTitle>
          <DialogDescription>
            Understanding how verification, redemptions, and payments work
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Dashboard Overview */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Info className="w-5 h-5 mr-2 text-facebook-blue" />
                The Dashboard: Your Control Room
              </h3>
              <p className="text-gray-600">
                Think of your dashboard as your well's command center. It's where you can see every step 
                from setup → verification → payout.
              </p>
              <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="font-medium text-sm">Well Verification Status</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="font-medium text-sm">Redemption Activity</div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="font-medium text-sm">Payouts Dashboard</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Well Verification Status */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-green-600" />
                1. Well Verification Status — "You're in Line for Approval"
              </h3>
              <p className="text-gray-600 mb-3">
                Since you registered, your well is now in the <strong>community voting phase</strong>. 
                Here's what's happening:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                <li>Other verified farmers and well owners see your well's profile (location, flow rate, water quality, etc.)</li>
                <li>They vote <strong>YES</strong> or <strong>NO</strong> to confirm it's real</li>
                <li>You'll usually see a progress bar showing vote counts</li>
              </ul>
              <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-sm font-medium text-green-800 mb-1">Example Progress:</div>
                <div className="text-sm text-green-700">✅ 12 YES votes / ❌ 1 NO vote</div>
              </div>
              <p className="text-gray-600 mt-3">
                Once it hits the required threshold (like 15 YES votes), the system changes your status from 
                <strong> Pending Verification</strong> → <strong>Approved</strong>.
              </p>
              <p className="text-gray-600 mt-2">
                At that point, your well gets an on-chain ID and becomes active in the network. 
                You'll get an email and see a green "Verified" badge next to your well name.
              </p>
            </CardContent>
          </Card>

          {/* Redemption Activity */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                2. Redemption Activity — "Water Sales in Action"
              </h3>
              <p className="text-gray-600 mb-3">
                Once your well is verified, it officially joins the <strong>Redemption Network</strong>. 
                Here's what that means:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                <li>Each <strong>G69 token</strong> represents 1 ounce of redeemable water</li>
                <li>Token holders can come to your well (or request water delivery through the system)</li>
                <li>When they redeem, the blockchain records which well, how many tokens, and the current TWAP price (15-minute average)</li>
              </ul>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left">Date</th>
                      <th className="px-4 py-2 text-left">Redeemed Tokens</th>
                      <th className="px-4 py-2 text-left">TWAP Price</th>
                      <th className="px-4 py-2 text-left">Total Value</th>
                      <th className="px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-gray-200">
                      <td className="px-4 py-2">Oct 21</td>
                      <td className="px-4 py-2">100,000</td>
                      <td className="px-4 py-2">$0.005</td>
                      <td className="px-4 py-2">$500</td>
                      <td className="px-4 py-2 text-orange-600">Pending Payout</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-gray-600 mt-3 text-sm">
                This lets you watch your redemptions in real time.
              </p>
            </CardContent>
          </Card>

          {/* Payouts Dashboard */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                3. Payouts Dashboard — "Your Digital Paycheck"
              </h3>
              <p className="text-gray-600 mb-3">
                This is the fun part 💵
              </p>
              <p className="text-gray-600 mb-2">
                Once a redemption is recorded, the system calculates your <strong>payout automatically</strong>:
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-3">
                <div className="font-mono text-sm text-blue-900">
                  Payout = Tokens Redeemed × TWAP Price × 0.97
                </div>
              </div>
              <p className="text-gray-600 mb-2">
                The 0.97 means you keep <strong>97%</strong>, and the platform keeps 3% for operations.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 my-3">
                <div className="text-sm font-medium text-green-800 mb-1">Example:</div>
                <div className="text-sm text-green-700">
                  100,000 tokens × $0.005 = $500 total → you get <strong>$485</strong>
                </div>
              </div>
              <p className="text-gray-600 mb-3">
                Then the payment processor schedules your payout for the next business day (T+1).
              </p>
              <div className="space-y-2 ml-4">
                <div className="flex items-center text-sm">
                  <Clock className="w-4 h-4 mr-2 text-orange-500" />
                  <span className="text-gray-600"><strong>Pending</strong> — redemption just logged</span>
                </div>
                <div className="flex items-center text-sm">
                  <Clock className="w-4 h-4 mr-2 text-blue-500" />
                  <span className="text-gray-600"><strong>Processing</strong> — funds are being converted from USDC to USD</span>
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
                  <span className="text-gray-600"><strong>Paid</strong> — money sent to your bank account</span>
                </div>
              </div>
              <p className="text-gray-600 mt-3">
                There's also a "Total Earnings" section that sums up all your payouts.
              </p>
            </CardContent>
          </Card>

          {/* Payment Security */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-purple-600" />
                Behind the Scenes: Payment Security
              </h3>
              <p className="text-gray-600">
                Genesis 6:9 keeps a <strong>USDC reserve pool</strong>, like a digital vault full of stablecoins 
                that always equal real U.S. dollars. This ensures:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4 mt-2">
                <li>Every redemption is <strong>fully backed</strong></li>
                <li>Payments can't "bounce"</li>
                <li>Your earnings stay protected even if token prices fluctuate</li>
              </ul>
              <p className="text-gray-600 mt-2">
                All of this is visible on-chain, so it's transparent and verifiable.
              </p>
            </CardContent>
          </Card>

          {/* Extra Features */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-3">🔔 Extra Dashboard Features</h3>
              <ul className="space-y-2 text-gray-600">
                <li><strong>Quality Testing Tab:</strong> Shows your lab test data (pH, bacteria, metals, etc.) so people can trust your water</li>
                <li><strong>Network Growth Tracker:</strong> Displays how many wells have joined (10, 50, 100+ milestones)</li>
                <li><strong>Analytics:</strong> Charts showing token redemptions, total gallons redeemed, and payout trends</li>
              </ul>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className="bg-facebook-blue text-white">
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-3">🌟 Summary — "You're Almost There!"</h3>
              <p className="mb-3">
                You've done the hard part already — your well is in line for verification. 
                Here's what happens next:
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>✅ Wait for enough YES votes (usually 1–2 weeks)</li>
                <li>💧 Your well becomes an official redemption site</li>
                <li>💰 Each time someone redeems G69 tokens for your water, you earn payouts automatically</li>
                <li>📊 You can track everything — votes, redemptions, and payouts — right on your dashboard</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
