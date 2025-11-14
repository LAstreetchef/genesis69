import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Droplet, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import LocationFinder from "@/components/location-finder";
import ConsumerCheckout from "@/components/consumer-checkout";

export default function BuyWater() {
  const [, setLocation] = useLocation();
  const [selectedWellId, setSelectedWellId] = useState<string | null>(null);
  const [selectedWellName, setSelectedWellName] = useState<string>("");
  const [selectedWellLocation, setSelectedWellLocation] = useState<string>("");

  const handleSelectLocation = (wellId: string, wellName: string, wellLocation: string) => {
    setSelectedWellId(wellId);
    setSelectedWellName(wellName);
    setSelectedWellLocation(wellLocation);
    // Scroll to checkout section
    document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Simple Header - No Navigation */}
      <header className="bg-white border-b border-gray-200 py-4 px-6">
        <div className="max-w-6xl mx-auto flex items-center">
          <Droplet className="h-8 w-8 text-blue-600 mr-2" />
          <h1 className="text-2xl font-bold text-gray-900">Fresh Well Water</h1>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-blue-600 mb-6">
            95% Cheaper Than Bottled Water
          </h2>
          
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Get fresh, lab-tested water from verified local wells. Same quality as premium bottled water, 
            without the plastic waste or high prices.
          </p>

          <div className="flex justify-center">
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-lg px-8"
              onClick={() => setLocation('/buy-water#locations')}
              data-testid="button-find-water"
            >
              Find Water Near You
            </Button>
          </div>
        </div>

        {/* Price Comparison */}
        <Card className="mb-16 shadow-xl border-2 border-blue-200">
          <CardContent className="p-10">
            <div className="flex items-center justify-center mb-6">
              <TrendingDown className="w-8 h-8 text-green-600 mr-3" />
              <h3 className="text-3xl font-bold text-gray-900">Price Comparison</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Grocery Store Bottled */}
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <div className="text-sm text-gray-500 mb-2">Grocery Store Bottled</div>
                <div className="text-4xl font-bold text-gray-900 mb-2">$1.50</div>
                <div className="text-sm text-gray-600">per gallon</div>
                <div className="mt-4 text-xs text-gray-500">
                  Plus plastic waste
                </div>
              </div>

              {/* Premium Delivery */}
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <div className="text-sm text-gray-500 mb-2">Premium Water Delivery</div>
                <div className="text-4xl font-bold text-gray-900 mb-2">$2.00</div>
                <div className="text-sm text-gray-600">per gallon</div>
                <div className="mt-4 text-xs text-gray-500">
                  Delivery fees extra
                </div>
              </div>

              {/* Our Price - Highlighted */}
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-center text-white relative">
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-500 hover:bg-green-500">
                  SAVE 95%
                </Badge>
                <div className="text-sm mb-2 opacity-90">Fresh Well Water</div>
                <div className="text-5xl font-bold mb-2">$0.50</div>
                <div className="text-sm opacity-90">per gallon</div>
                <div className="mt-4 text-xs opacity-75">
                  Lab tested • No plastic
                </div>
              </div>
            </div>

            {/* Savings Example */}
            <div className="mt-8 bg-green-50 rounded-lg p-6 border-2 border-green-200">
              <div className="text-center">
                <p className="text-lg text-gray-700 mb-2">
                  <strong>Example:</strong> A family using 20 gallons/month
                </p>
                <div className="flex justify-center items-center gap-8 flex-wrap">
                  <div>
                    <div className="text-sm text-gray-600">Grocery Store</div>
                    <div className="text-2xl font-bold text-gray-900">$30/month</div>
                  </div>
                  <div className="text-3xl text-green-600">→</div>
                  <div>
                    <div className="text-sm text-blue-600">Fresh Well Water</div>
                    <div className="text-2xl font-bold text-blue-600">$10/month</div>
                  </div>
                  <div className="bg-green-600 text-white px-4 py-2 rounded-full font-bold">
                    Save $20/month
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Water Quality Section */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              <Sparkles className="inline w-8 h-8 text-blue-600 mr-2" />
              Premium Quality, Lab Verified
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Every water source is tested by certified laboratories and meets or exceeds EPA standards
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="text-center">
              <CardContent className="p-6">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="font-bold text-lg mb-2">Lab Tested</h4>
                <p className="text-sm text-gray-600">
                  10-parameter testing for purity and safety
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Droplet className="w-8 h-8 text-purple-600" />
                </div>
                <h4 className="font-bold text-lg mb-2">Natural Source</h4>
                <p className="text-sm text-gray-600">
                  Fresh groundwater from verified private wells
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-yellow-600" />
                </div>
                <h4 className="font-bold text-lg mb-2">No Chemicals</h4>
                <p className="text-sm text-gray-600">
                  No chlorine or municipal treatment additives
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Spring Water Quality Callout */}
          <Card className="mt-8 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-300 shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="bg-blue-600 w-12 h-12 rounded-full flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-3">Why Spring Water is Superior</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Flowing spring water is often considered superior to municipal water because it comes from natural underground sources that are continually filtered through layers of rock and mineral-rich earth. This natural process not only purifies the water but also infuses it with trace minerals like calcium and magnesium, which can enhance taste and health benefits. Unlike municipal water, which is treated with chemicals such as chlorine and fluoride, spring water is typically bottled at the source to preserve its natural balance and freshness. The result is a cleaner, crisper taste that reflects the purity of its origin.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div id="how-it-works" className="mb-16">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-10">How It Works</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h4 className="text-xl font-bold mb-3">Choose Location</h4>
              <p className="text-gray-600">
                Find a verified water pickup location near you. See water quality reports and availability.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h4 className="text-xl font-bold mb-3">Purchase Online</h4>
              <p className="text-gray-600">
                Select how many gallons you need and pay securely with credit/debit card. Get instant confirmation.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h4 className="text-xl font-bold mb-3">Pick Up Water</h4>
              <p className="text-gray-600">
                Bring your containers to the location. Show your confirmation code and fill up. That's it!
              </p>
            </div>
          </div>
        </div>

        {/* Locations Section */}
        <div id="locations" className="mb-16">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-10">Find Water Near You</h3>
          <LocationFinder onSelectLocation={handleSelectLocation} />
        </div>

        {/* Checkout Section */}
        {selectedWellId && (
          <div id="checkout" className="mb-16">
            <h3 className="text-3xl font-bold text-center text-gray-900 mb-10">
              Complete Your Order
            </h3>
            <div className="max-w-2xl mx-auto">
              <ConsumerCheckout
                wellId={selectedWellId}
                wellName={selectedWellName}
                wellLocation={selectedWellLocation}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 px-6 mt-20">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-400 text-sm">
            Fresh Well Water • Affordable • Sustainable • Lab Tested
          </p>
        </div>
      </footer>
    </div>
  );
}
