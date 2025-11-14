import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Users, Gift } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type Referral = {
  id: string;
  referrerId: string;
  referredUserId: string;
  referredWellId: string | null;
  status: 'pending' | 'verified' | 'rewarded' | 'cancelled';
  tokensAwarded: number;
  verifiedAt: string | null;
  rewardedAt: string | null;
  createdAt: string;
};

type ReferralCodeData = {
  referralCode: string;
  shareLink: string;
};

export default function ReferralDashboard() {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  // Fetch referral code
  const { data: codeData } = useQuery<ReferralCodeData>({
    queryKey: ['/api/referrals/code'],
  });

  // Fetch user's referrals
  const { data: referrals = [] } = useQuery<Referral[]>({
    queryKey: ['/api/referrals/user'],
  });

  // Calculate stats
  const verifiedCount = referrals.filter(r => r.status === 'verified' || r.status === 'rewarded').length;
  const pendingCount = referrals.filter(r => r.status === 'pending').length;
  const totalTokensEarned = referrals
    .filter(r => r.status === 'rewarded')
    .reduce((sum, r) => sum + r.tokensAwarded, 0);

  const handleCopyLink = async () => {
    if (!codeData?.shareLink) return;
    
    try {
      await navigator.clipboard.writeText(codeData.shareLink);
      setCopied(true);
      toast({
        title: "Link copied!",
        description: "Share this link with well owners to earn referral rewards.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Verified Referrals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              <span className="text-3xl font-bold">{verifiedCount}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {pendingCount} pending verification
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tokens Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-blue-600" />
              <span className="text-3xl font-bold">{totalTokensEarned.toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              100,000 tokens per verified well
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              USD Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">
                ${(verifiedCount * 56).toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              ~$56 per verified referral
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Referral Link Card */}
      <Card>
        <CardHeader>
          <CardTitle>Your Referral Link</CardTitle>
          <CardDescription>
            Share this link with well owners. You'll earn 100,000 G69 tokens (~$56) when they register a well that gets verified by the community.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={codeData?.shareLink || 'Loading...'}
              readOnly
              className="font-mono text-sm"
              data-testid="input-referral-link"
            />
            <Button
              onClick={handleCopyLink}
              variant="outline"
              className="shrink-0"
              data-testid="button-copy-link"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span className="ml-2">{copied ? 'Copied!' : 'Copy'}</span>
            </Button>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-semibold">Your referral code:</span>
            <code className="px-2 py-1 bg-muted rounded" data-testid="text-referral-code">
              {codeData?.referralCode || 'Loading...'}
            </code>
          </div>
        </CardContent>
      </Card>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Referrals</CardTitle>
          <CardDescription>
            Track wells you've referred and your earnings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {referrals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">No referrals yet</p>
              <p className="text-sm mt-2">Share your referral link to start earning!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {referrals.map((referral) => (
                <div
                  key={referral.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                  data-testid={`referral-item-${referral.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Well Referral</span>
                      <Badge
                        variant={
                          referral.status === 'rewarded'
                            ? 'default'
                            : referral.status === 'verified'
                            ? 'secondary'
                            : 'outline'
                        }
                        data-testid={`badge-status-${referral.id}`}
                      >
                        {referral.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {referral.status === 'pending' && 'Waiting for well verification'}
                      {referral.status === 'verified' && 'Verified! Processing reward...'}
                      {referral.status === 'rewarded' && `Earned ${referral.tokensAwarded.toLocaleString()} tokens`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Referred: {new Date(referral.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    {referral.status === 'rewarded' && (
                      <div className="text-lg font-bold text-green-600">
                        +{referral.tokensAwarded.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
