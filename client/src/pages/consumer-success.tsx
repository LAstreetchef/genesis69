import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, MapPin, Clock, Droplet, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

interface SuccessData {
  success: boolean;
  requiresAuth?: boolean;
  sessionId?: string;
  message?: string;
  pickupCode?: string;
  redemptionId?: string;
  gallons?: number;
  wellId?: string;
}

export default function ConsumerSuccess() {
  const [, setLocation] = useLocation();
  const [successData, setSuccessData] = useState<SuccessData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSuccessData = async () => {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get('session_id');
      
      if (!sessionId) {
        setError("No session ID found");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/consumer/checkout/success?session_id=${sessionId}`, {
          credentials: 'include',
        });
        
        if (!response.ok) {
          throw new Error('Failed to process checkout');
        }
        
        const data = await response.json();
        setSuccessData(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSuccessData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Processing your order...</p>
        </div>
      </div>
    );
  }

  if (error || !successData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Something Went Wrong</h2>
            <p className="text-gray-600 mb-6">
              {error || "Unable to process your order. Please contact support."}
            </p>
            <Button onClick={() => setLocation('/buy-water')}>
              Return to Marketplace
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Guest user needs to log in to claim pickup code
  if (successData.requiresAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-6">
              {successData.message || "Please log in or create an account to get your pickup code"}
            </p>
            <div className="space-y-3">
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => setLocation(`/auth?session_id=${successData.sessionId}`)}
                data-testid="button-login"
              >
                Log In to Get Pickup Code
              </Button>
              <Button 
                variant="outline"
                className="w-full"
                onClick={() => setLocation('/buy-water')}
                data-testid="button-back"
              >
                Return to Marketplace
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              Your payment has been processed. After logging in, you'll receive your pickup confirmation code.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-full mb-4">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Order Confirmed!
          </h1>
          <p className="text-xl text-gray-600">
            Your water is ready for pickup
          </p>
        </div>

        {/* Pickup Code Card */}
        <Card className="mb-6 shadow-2xl border-2 border-green-300" data-testid="pickup-code-card">
          <CardHeader className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
            <CardTitle className="text-center text-2xl">
              Your Pickup Confirmation Code
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="bg-white rounded-lg border-4 border-dashed border-blue-400 p-8 mb-6">
              <div className="text-center">
                <div className="text-sm text-gray-500 mb-2">Show this code at pickup:</div>
                <div 
                  className="text-5xl font-bold text-blue-600 tracking-wider font-mono mb-4"
                  data-testid="pickup-code"
                >
                  {successData.pickupCode || 'N/A'}
                </div>
                <Badge className="bg-green-500 text-white hover:bg-green-500 text-lg px-4 py-2">
                  {successData.gallons || 0} {successData.gallons === 1 ? 'Gallon' : 'Gallons'}
                </Badge>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Important Pickup Information:
              </h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>✓ Bring your own containers (any size)</li>
                <li>✓ Show this code to the well owner</li>
                <li>✓ Fill up to {successData.gallons || 0} gallons total</li>
                <li>✓ Valid for 30 days from today</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="w-6 h-6 mr-2 text-blue-600" />
              What Happens Next?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 font-bold flex-shrink-0">
                  1
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Check Your Email</h4>
                  <p className="text-sm text-gray-600">
                    We've sent this pickup code to your email with the well location details
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 font-bold flex-shrink-0">
                  2
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Visit the Well Location</h4>
                  <p className="text-sm text-gray-600">
                    Bring clean containers and head to the pickup address during business hours
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 font-bold flex-shrink-0">
                  3
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Show Your Code & Fill Up</h4>
                  <p className="text-sm text-gray-600">
                    Present your confirmation code and fill your containers with fresh water
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button
            size="lg"
            variant="outline"
            onClick={() => window.print()}
            data-testid="button-print"
          >
            Print This Page
          </Button>
          <Button
            size="lg"
            onClick={() => setLocation('/buy-water')}
            data-testid="button-buy-more"
          >
            <Droplet className="w-5 h-5 mr-2" />
            Buy More Water
          </Button>
        </div>

        {/* Help Section */}
        <Card className="mt-8 bg-gray-50">
          <CardContent className="p-6">
            <div className="text-center text-sm text-gray-600">
              <p className="mb-2">
                <strong>Need help?</strong> Contact the well owner directly or reach out to our support team.
              </p>
              <p className="text-xs text-gray-500">
                Order ID: {successData.redemptionId || 'N/A'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
