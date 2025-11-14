import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Droplet, ShoppingCart, Check } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface ConsumerCheckoutProps {
  wellId: string;
  wellName: string;
  wellLocation: string;
}

const GALLON_OPTIONS = [
  { gallons: 5, popular: false },
  { gallons: 10, popular: true },
  { gallons: 20, popular: false },
  { gallons: 50, popular: false },
];

const PRICE_PER_GALLON = 0.50; // $0.50 per gallon

export default function ConsumerCheckout({ wellId, wellName, wellLocation }: ConsumerCheckoutProps) {
  const [selectedGallons, setSelectedGallons] = useState(10);
  const { toast } = useToast();

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/consumer/checkout", {
        wellId,
        gallons: selectedGallons,
      });
      const data = await response.json();
      return data as { sessionId: string };
    },
    onSuccess: async (data) => {
      const stripe = await stripePromise;
      if (!stripe) {
        toast({
          title: "Error",
          description: "Payment system not available. Please try again.",
          variant: "destructive",
        });
        return;
      }
      
      const { error } = await stripe.redirectToCheckout({
        sessionId: data.sessionId,
      });
      
      if (error) {
        toast({
          title: "Payment Error",
          description: error.message,
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Checkout Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const totalPrice = selectedGallons * PRICE_PER_GALLON;
  const totalOunces = selectedGallons * 128; // For internal reference only

  return (
    <Card className="shadow-2xl border-2 border-blue-300">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-green-50">
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="w-6 h-6 text-blue-600" />
          Complete Your Purchase
        </CardTitle>
        <div className="text-sm text-gray-600 mt-2">
          <div className="font-semibold">{wellName}</div>
          <div className="text-xs">{wellLocation}</div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {/* Gallon Selector */}
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-3 block">
            How many gallons do you need?
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {GALLON_OPTIONS.map((option) => (
              <button
                key={option.gallons}
                onClick={() => setSelectedGallons(option.gallons)}
                className={`relative p-4 rounded-lg border-2 transition-all ${
                  selectedGallons === option.gallons
                    ? 'border-blue-600 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
                data-testid={`gallon-option-${option.gallons}`}
              >
                {option.popular && (
                  <Badge className="absolute -top-2 -right-2 bg-green-500 text-white text-xs">
                    Popular
                  </Badge>
                )}
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">{option.gallons}</div>
                  <div className="text-xs text-gray-600 mt-1">gallons</div>
                  <div className="text-sm font-semibold text-blue-600 mt-1">
                    ${(option.gallons * PRICE_PER_GALLON).toFixed(2)}
                  </div>
                </div>
                {selectedGallons === option.gallons && (
                  <div className="absolute top-1 right-1">
                    <div className="bg-blue-600 rounded-full p-1">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Price Summary */}
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Gallons:</span>
                <span className="font-semibold">{selectedGallons}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Price per gallon:</span>
                <span className="font-semibold">${PRICE_PER_GALLON.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-green-600">
                <span>You save vs. bottled water:</span>
                <span className="font-semibold">
                  ${((selectedGallons * 1.50) - totalPrice).toFixed(2)}
                </span>
              </div>
              <div className="pt-2 border-t border-gray-300">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold text-blue-600" data-testid="total-price">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What You Get */}
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="text-sm font-semibold text-blue-900 mb-2">
            <Droplet className="inline w-4 h-4 mr-1" />
            What You Get:
          </div>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>✓ {selectedGallons} gallons of fresh, lab-tested well water</li>
            <li>✓ Pickup confirmation code sent instantly</li>
            <li>✓ Fill any containers you bring</li>
            <li>✓ No plastic waste, no delivery fees</li>
          </ul>
        </div>

        {/* Checkout Button */}
        <Button
          size="lg"
          className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6"
          onClick={() => checkoutMutation.mutate()}
          disabled={checkoutMutation.isPending}
          data-testid="button-checkout"
        >
          {checkoutMutation.isPending ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
              Processing...
            </>
          ) : (
            <>
              <ShoppingCart className="w-5 h-5 mr-2" />
              Pay ${totalPrice.toFixed(2)} - Get Pickup Code
            </>
          )}
        </Button>

        <p className="text-xs text-center text-gray-500">
          Secure payment processed by Stripe • Instant confirmation • No subscription
        </p>
      </CardContent>
    </Card>
  );
}
