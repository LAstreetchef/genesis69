import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Redemption } from "@shared/schema";

export default function TokenRedemption() {
  const [selectedLocation, setSelectedLocation] = useState<{id: string, name: string, type: string}>({id: "", name: "", type: ""});
  const [tokensToRedeem, setTokensToRedeem] = useState(128); // Default 1 gallon
  const [isRedemptionOpen, setIsRedemptionOpen] = useState(false);
  const { toast } = useToast();

  const { data: userTokens } = useQuery({
    queryKey: ["/api/tokens/user"],
    refetchInterval: 30000,
  });

  const { data: redemptionLocations, isLoading: locationsLoading } = useQuery({
    queryKey: ["/api/redemption-locations"],
    refetchInterval: 60000,
  });

  const { data: userRedemptions, isLoading: redemptionsLoading } = useQuery<Redemption[]>({
    queryKey: ["/api/redemptions/user"],
    refetchInterval: 30000,
  });

  const tokenBalance = (userTokens as any)?.balance || 0;
  const gallonsToReceive = tokensToRedeem / 128;

  const redemptionMutation = useMutation({
    mutationFn: async (redemptionData: any) => {
      const response = await apiRequest("POST", "/api/redemptions", redemptionData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Redemption Successful",
        description: `You have successfully redeemed ${tokensToRedeem} tokens for ${gallonsToReceive.toFixed(2)} gallons of water!`,
      });
      setIsRedemptionOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Redemption Failed",
        description: error.message || "Failed to process redemption",
        variant: "destructive",
      });
    },
  });

  const handleRedeem = () => {
    if (!selectedLocation || tokensToRedeem <= 0) {
      toast({
        title: "Invalid Redemption",
        description: "Please select a location and enter a valid token amount.",
        variant: "destructive",
      });
      return;
    }

    if (tokensToRedeem > tokenBalance) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${tokenBalance} tokens available.`,
        variant: "destructive",
      });
      return;
    }

    const redemptionData = {
      tokensRedeemed: tokensToRedeem,
      ...(selectedLocation.type === 'well' 
        ? { wellId: selectedLocation.id }
        : { partnerId: selectedLocation.id }
      ),
    };
    
    redemptionMutation.mutate(redemptionData);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" data-testid={`badge-status-pending`}>Pending Confirmation</Badge>;
      case 'confirmed':
        return <Badge variant="default" data-testid={`badge-status-confirmed`}>Confirmed</Badge>;
      case 'fulfilled':
        return <Badge variant="outline" data-testid={`badge-status-fulfilled`}>Fulfilled</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" data-testid={`badge-status-cancelled`}>Declined</Badge>;
      default:
        return <Badge data-testid={`badge-status-${status}`}>{status}</Badge>;
    }
  };

  // Get redemption locations from API
  const locations = redemptionLocations ? [
    ...((redemptionLocations as any)?.wells || []).map((well: any) => ({
      id: well.id,
      name: `${well.name} (Verified Well)`,
      distance: well.distance,
      hours: well.hours,
      type: "well",
    })),
    ...((redemptionLocations as any)?.partners || []).map((partner: any) => ({
      id: partner.id,
      name: partner.name,
      distance: partner.distance,
      hours: partner.hours,
      type: "partner",
    })),
  ] : [];

  return (
    <Card className="bg-white shadow-lg">
      <CardContent className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">
          <i className="fas fa-tint text-facebook-blue mr-2"></i>
          Token Redemption
        </h3>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center mb-2">
            <i className="fas fa-info-circle text-facebook-blue mr-2"></i>
            <span className="font-medium text-blue-900">Your Token Balance</span>
          </div>
          <p className="text-lg font-bold text-blue-800">
            {tokenBalance} G69 Tokens ({(tokenBalance / 128).toFixed(2)} gallons equivalent)
          </p>
        </div>
        
        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-3">
              Available Redemption Locations
            </Label>
            
            <div className="space-y-3">
              {locationsLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin w-6 h-6 border-2 border-facebook-blue border-t-transparent rounded-full mx-auto"></div>
                  <p className="text-gray-600 mt-2">Loading redemption locations...</p>
                </div>
              ) : locations.length === 0 ? (
                <div className="text-center py-4 text-gray-600">
                  No redemption locations available
                </div>
              ) : (
                locations.map((location, index) => (
                  <div key={index} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900 flex items-center">
                        {location.type === 'well' ? (
                          <i className="fas fa-tint text-green-600 mr-2"></i>
                        ) : (
                          <i className="fas fa-store text-facebook-blue mr-2"></i>
                        )}
                        {location.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {location.distance} • {location.hours}
                      </div>
                    </div>
                    
                    <Dialog open={isRedemptionOpen} onOpenChange={setIsRedemptionOpen}>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm"
                          className={`${location.type === 'well' ? 'bg-green-600 hover:bg-green-700' : 'bg-facebook-blue hover:bg-facebook-light-blue'} text-white`}
                          disabled={tokenBalance === 0}
                          onClick={() => setSelectedLocation({id: location.id, name: location.name, type: location.type})}
                          data-testid={`button-redeem-${location.name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {location.type === 'well' ? 'Direct' : 'Redeem'}
                        </Button>
                      </DialogTrigger>
                    
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle className="flex items-center">
                            <i className="fas fa-tint text-facebook-blue mr-2"></i>
                            Redeem G69 Tokens
                          </DialogTitle>
                        </DialogHeader>
                        
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium text-gray-700">
                              Redemption Location
                            </Label>
                            <div className="mt-1 p-3 bg-gray-50 rounded-lg text-gray-900">
                              {selectedLocation.name}
                            </div>
                          </div>
                          
                          <div>
                            <Label htmlFor="tokens-to-redeem" className="text-sm font-medium text-gray-700">
                              Tokens to Redeem
                            </Label>
                            <Input
                              id="tokens-to-redeem"
                              type="number"
                              value={tokensToRedeem}
                              onChange={(e) => setTokensToRedeem(Number(e.target.value))}
                              placeholder="16"
                              min="1"
                              max={tokenBalance}
                              className="mt-1"
                              data-testid="input-tokens-to-redeem"
                            />
                            <div className="mt-1 text-xs text-gray-600">
                              = {gallonsToReceive.toFixed(2)} gallons of water (128 tokens = 1 gallon)
                            </div>
                          </div>
                          
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                            <div className="flex items-center">
                              <i className="fas fa-exclamation-triangle text-yellow-600 mr-2"></i>
                              <span className="text-sm font-medium text-yellow-800">
                                Redemption Confirmation
                              </span>
                            </div>
                            <p className="text-sm text-yellow-700 mt-1">
                              Once redeemed, tokens cannot be recovered. Please confirm the location and amount.
                            </p>
                          </div>
                          
                          <div className="flex gap-3">
                            <Button
                              variant="outline"
                              onClick={() => setIsRedemptionOpen(false)}
                              className="flex-1"
                              data-testid="button-cancel-redemption"
                            >
                              Cancel
                            </Button>
                            <Button
                              onClick={handleRedeem}
                              disabled={redemptionMutation.isPending || tokensToRedeem > tokenBalance}
                              className="flex-1 bg-facebook-blue hover:bg-facebook-light-blue"
                              data-testid="button-confirm-redemption"
                            >
                              {redemptionMutation.isPending ? (
                                <>
                                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                                  Processing...
                                </>
                              ) : (
                                'Redeem Tokens'
                              )}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        
        {tokenBalance === 0 && (
          <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="text-center">
              <i className="fas fa-coins text-gray-400 text-2xl mb-2"></i>
              <p className="text-gray-600">
                You don't have any tokens to redeem. Purchase G69 tokens first to access clean water at verified locations.
              </p>
            </div>
          </div>
        )}

        {/* Redemption History */}
        {userRedemptions && userRedemptions.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h4 className="text-lg font-bold text-gray-900 mb-4" data-testid="heading-redemption-history">
              <i className="fas fa-history text-facebook-blue mr-2"></i>
              Recent Redemptions
            </h4>
            <div className="space-y-3">
              {userRedemptions.map((redemption) => (
                <div 
                  key={redemption.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                  data-testid={`card-redemption-${redemption.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900" data-testid={`text-location-${redemption.id}`}>
                        {redemption.locationName}
                      </span>
                      {getStatusBadge(redemption.status)}
                    </div>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span data-testid={`text-tokens-${redemption.id}`}>
                        {redemption.tokensRedeemed} tokens
                      </span>
                      <span data-testid={`text-gallons-${redemption.id}`}>
                        {redemption.gallonsReceived.toFixed(2)} gallons
                      </span>
                      <span data-testid={`text-date-${redemption.id}`}>
                        {redemption.redemptionDate ? new Date(redemption.redemptionDate).toLocaleDateString() : 'Unknown'}
                      </span>
                    </div>
                    {redemption.status === 'pending' && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Waiting for well owner confirmation
                      </p>
                    )}
                    {redemption.status === 'confirmed' && redemption.pickupDate && (
                      <p className="text-xs text-green-600 mt-1">
                        Pickup scheduled for {new Date(redemption.pickupDate).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}