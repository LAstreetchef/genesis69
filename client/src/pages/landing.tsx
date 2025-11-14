import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import bgVideo from "@assets/bgvideo_1759071375838.mp4";

export default function Landing() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        data-testid="background-video"
      >
        <source src={bgVideo} type="video/mp4" />
      </video>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50 z-10"></div>

      {/* Content */}
      <div className="relative z-20 min-h-screen">
        {/* Navigation */}
        <nav className="bg-facebook-blue bg-opacity-90 backdrop-blur-sm shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <div className="flex-shrink-0 flex items-center">
                  <i className="fas fa-tint text-white text-2xl mr-3"></i>
                  <h1 className="text-white text-xl font-bold">Genesis6:9</h1>
                </div>
                <div className="hidden md:ml-10 md:flex items-center space-x-4">
                  <a href="/how-it-works" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-how-it-works-nav">
                    How It Works
                  </a>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => window.location.href = '/how-it-works'}
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-facebook-blue hidden sm:block"
                  data-testid="button-how-it-works"
                >
                  How It Works
                </Button>
                <Button 
                  onClick={() => window.location.href = '/auth'}
                  className="bg-white text-facebook-blue hover:bg-gray-100"
                  data-testid="button-login"
                >
                  Log In
                </Button>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card className="bg-white shadow-lg">
          <CardContent className="p-12 text-center">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Welcome to Genesis6:9
              </h1>
              <Button 
                onClick={() => window.location.href = '/how-it-works'}
                variant="outline"
                className="border-facebook-blue text-facebook-blue hover:bg-facebook-blue hover:text-white mb-6"
                data-testid="button-how-it-works-hero"
              >
                <i className="fas fa-question-circle mr-2"></i>
                How Does This Work?
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="text-center">
                <div className="bg-facebook-blue text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-tint text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2">Tokenize Your Well</h3>
                <p className="text-gray-600">
                  Convert your well water equity into G69 tokens and start earning from your water resources.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-facebook-blue text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-coins text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2">Trade for Profit</h3>
                <p className="text-gray-600">
                  Buy G69 at $0.00249/oz base price (~36% savings vs retail water at $0.0039/oz through prepayment) and trade on DEX for appreciation potential.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-facebook-blue text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-exchange-alt text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2">Redeem Water</h3>
                <p className="text-gray-600">
                  Use your tokens to get fresh water at verified wells and distribution locations nationwide.
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-900">Ready to Join the Water Revolution?</h3>
              <p className="text-gray-600 mb-6">
                Sign in to register your well, purchase tokens, or start participating in our community verification system.
              </p>
              <Button 
                onClick={() => window.location.href = '/auth'}
                className="bg-facebook-blue hover:bg-facebook-light-blue text-white px-8 py-3 text-lg"
                data-testid="button-get-started"
              >
                <i className="fas fa-user-plus mr-2"></i>
                Get Started Now
              </Button>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}
