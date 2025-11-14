import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function VotingInterface() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: unverifiedWells, isLoading } = useQuery({
    queryKey: ["/api/wells/unverified"],
  });

  const { data: userTokens } = useQuery({
    queryKey: ["/api/tokens/user"],
  });

  const voteMutation = useMutation({
    mutationFn: async ({ wellId, voteType }: { wellId: string; voteType: 'yes' | 'no' }) => {
      const res = await apiRequest("POST", "/api/votes", { wellId, voteType });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Vote Submitted",
        description: "Your vote has been recorded successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wells/unverified"] });
      queryClient.invalidateQueries({ queryKey: ["/api/votes"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth";
        }, 500);
        return;
      }
      toast({
        title: "Vote Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleVote = (wellId: string, voteType: 'yes' | 'no') => {
    voteMutation.mutate({ wellId, voteType });
  };

  if (isLoading) {
    return (
      <Card className="bg-white shadow-lg">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-300 rounded mb-4"></div>
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-300 rounded-lg"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white shadow-lg">
      <CardContent className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          <i className="fas fa-vote-yea text-facebook-blue mr-2"></i>
          Community Verification
        </h3>
        
        <div className="space-y-4">
          {!unverifiedWells || (unverifiedWells as any)?.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-check-circle text-4xl mb-3 text-green-500"></i>
              <p>No wells pending verification</p>
            </div>
          ) : (
            (unverifiedWells as any)?.map((well: any) => (
              <WellVotingCard 
                key={well.id} 
                well={well} 
                onVote={handleVote}
                votingPower={(userTokens as any)?.balance || 0}
                isVoting={voteMutation.isPending}
              />
            ))
          )}
        </div>
        
        <div className="mt-4 text-xs text-gray-500 text-center">
          Your voting power: {(userTokens as any)?.balance || 0} tokens
        </div>
      </CardContent>
    </Card>
  );
}

function WellVotingCard({ 
  well, 
  onVote, 
  votingPower, 
  isVoting 
}: { 
  well: any; 
  onVote: (wellId: string, voteType: 'yes' | 'no') => void;
  votingPower: number;
  isVoting: boolean;
}) {
  const { data: votes } = useQuery({
    queryKey: ["/api/votes", well.id],
  });

  const yesVotes = (votes as any)?.filter((v: any) => v.voteType === 'yes').reduce((sum: number, v: any) => sum + v.votingPower, 0) || 0;
  const noVotes = (votes as any)?.filter((v: any) => v.voteType === 'no').reduce((sum: number, v: any) => sum + v.votingPower, 0) || 0;
  const totalVotes = yesVotes + noVotes;
  const yesPercentage = totalVotes > 0 ? (yesVotes / totalVotes) * 100 : 0;

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-yellow-50">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-medium text-gray-900">{well.location}</h4>
          <p className="text-sm text-gray-600">
            {well.flowRateGpm} GPM • {well.qualityGrade} Quality • Est. {well.establishmentYear}
          </p>
        </div>
        <span className="bg-yellow-600 text-white px-2 py-1 rounded-full text-xs">
          PENDING
        </span>
      </div>
      
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-gray-600">
          Current Votes: <span className="font-medium">{yesVotes} YES / {noVotes} NO</span>
        </div>
        <div className="text-xs text-gray-500">
          Need 1000+ voting power & 60% approval
        </div>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
        <div 
          className="bg-green-500 h-2 rounded-full transition-all duration-300" 
          style={{ width: `${yesPercentage}%` }}
        ></div>
      </div>
      
      <div className="flex space-x-2">
        <Button 
          onClick={() => onVote(well.id, 'yes')}
          disabled={votingPower === 0 || isVoting}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm"
          data-testid={`button-vote-yes-${well.id}`}
        >
          <i className="fas fa-thumbs-up mr-2"></i>Vote YES
        </Button>
        <Button 
          onClick={() => onVote(well.id, 'no')}
          disabled={votingPower === 0 || isVoting}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm"
          data-testid={`button-vote-no-${well.id}`}
        >
          <i className="fas fa-thumbs-down mr-2"></i>Vote NO
        </Button>
      </div>
    </div>
  );
}
