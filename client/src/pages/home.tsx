import { useAuth } from "@/hooks/useAuth";
import NavigationHeader from "@/components/navigation-header";
import HeroDashboard from "@/components/hero-dashboard";
import TokenPurchase from "@/components/token-purchase";
import TokenRedemption from "@/components/token-redemption";
import NetworkAnalytics from "@/components/network-analytics";
import TokenDashboard from "@/components/token-dashboard";
import ReferralDashboard from "@/components/referral-dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <HeroDashboard />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Token Management */}
          <div className="lg:col-span-2 space-y-8">
            <TokenPurchase />
            <TokenRedemption />
          </div>

          {/* Right Column: Network Status */}
          <div className="space-y-8">
            <TokenDashboard />
            <NetworkAnalytics />
          </div>
        </div>
        
        {/* Referral Program Section */}
        <div className="mt-8">
          <ReferralDashboard />
        </div>
        
        {/* Bottom Banner */}
        <Card className="mt-12 bg-white shadow-lg">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Join the Water Revolution</h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Own tokenized water rights from our verified Genesis Well in Colebrook, NH. 
              Each G69 token represents 1 fluid ounce of pure water, redeemable on-chain.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                className="bg-facebook-blue hover:bg-facebook-light-blue text-white px-8 py-3"
                onClick={() => window.location.href = '/checkout'}
              >
                <i className="fas fa-coins mr-2"></i>
                Buy G69 Tokens
              </Button>
              <Button 
                variant="outline" 
                className="border-facebook-blue text-facebook-blue hover:bg-facebook-light-blue hover:text-white px-8 py-3"
                onClick={() => window.location.href = '/how-it-works'}
              >
                <i className="fas fa-info-circle mr-2"></i>
                Learn More
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
