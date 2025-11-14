import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import NavigationHeader from "@/components/navigation-header";

interface Well {
  id: string;
  name: string;
  location: string;
  coordinates: string;
  flowRateGpm: number;
  waterQuality: string;
  description: string;
  ownerId: string;
  createdAt: string;
}

interface Vote {
  id: string;
  wellId: string;
  userId: string;
  support: boolean;
  tokenWeight: number;
  createdAt: string;
}

export default function Voting() {
  const { toast } = useToast();

  const { data: unverifiedWells, isLoading: wellsLoading } = useQuery({
    queryKey: ["/api/wells/unverified"],
    refetchInterval: 30000,
  });

  const { data: userTokens } = useQuery({
    queryKey: ["/api/tokens/user"],
    refetchInterval: 30000,
  });

  const voteMutation = useMutation({
    mutationFn: (voteData: { wellId: string; voteType: 'yes' | 'no' }) =>
      apiRequest("POST", "/api/votes", voteData),
    onSuccess: () => {
      toast({
        title: "Vote Submitted",
        description: "Your vote has been recorded successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wells/unverified"] });
    },
    onError: (error: any) => {
      toast({
        title: "Vote Failed",
        description: error.message || "Failed to submit vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleVote = (wellId: string, voteType: 'yes' | 'no') => {
    if (!userTokens?.balance || userTokens.balance === 0) {
      toast({
        title: "No Voting Power",
        description: "You need to purchase G69 tokens to vote on well verification.",
        variant: "destructive",
      });
      return;
    }

    voteMutation.mutate({ wellId, voteType });
  };

  if (wellsLoading) {
    return (
      <div className="min-h-screen bg-facebook-gray">
        <NavigationHeader />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-300 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-facebook-gray">
      <NavigationHeader />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            <i className="fas fa-vote-yea text-facebook-blue mr-3"></i>
            Well Verification Voting
          </h1>
          <p className="text-lg text-gray-600">
            Vote to verify new water wells using your G69 token weight. Help build a trusted network of verified water sources.
          </p>
          
          {userTokens && (
            <div className="mt-4 p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Your Voting Power</span>
                <span className="font-bold text-facebook-blue" data-testid="text-voting-power">
                  {userTokens.balance.toLocaleString()} G69 Tokens
                </span>
              </div>
            </div>
          )}
        </div>

        {!unverifiedWells || unverifiedWells.length === 0 ? (
          <Card className="bg-white shadow-lg">
            <CardContent className="p-8 text-center">
              <i className="fas fa-check-circle text-green-500 text-4xl mb-4"></i>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Wells Pending Verification</h3>
              <p className="text-gray-600">
                All submitted wells have been verified. Check back later for new submissions.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {unverifiedWells.map((well: Well) => (
              <Card key={well.id} className="bg-white shadow-lg" data-testid={`card-well-${well.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <i className="fas fa-water text-facebook-blue mr-3"></i>
                      {well.name}
                    </div>
                    <span className="text-sm font-normal text-gray-500">
                      Submitted {new Date(well.createdAt).toLocaleDateString()}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Location Details</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Location:</span>
                          <span data-testid={`text-location-${well.id}`}>{well.location}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Coordinates:</span>
                          <span data-testid={`text-coordinates-${well.id}`}>{well.coordinates}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Flow Rate:</span>
                          <span data-testid={`text-flow-rate-${well.id}`}>{well.flowRateGpm} GPM</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Water Quality:</span>
                          <span className="capitalize" data-testid={`text-quality-${well.id}`}>{well.waterQuality}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                      <p className="text-sm text-gray-600" data-testid={`text-description-${well.id}`}>
                        {well.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-600">
                      Cast your vote to verify this well:
                    </div>
                    <div className="flex space-x-3">
                      <Button
                        onClick={() => handleVote(well.id, 'no')}
                        disabled={voteMutation.isPending}
                        variant="outline"
                        className="border-red-300 text-red-700 hover:bg-red-50"
                        data-testid={`button-reject-${well.id}`}
                      >
                        <i className="fas fa-times mr-2"></i>
                        Reject
                      </Button>
                      <Button
                        onClick={() => handleVote(well.id, 'yes')}
                        disabled={voteMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        data-testid={`button-approve-${well.id}`}
                      >
                        <i className="fas fa-check mr-2"></i>
                        Approve
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}