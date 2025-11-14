import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import WalletButton from "@/components/wallet-button";
import ModeIndicator from "@/components/mode-indicator";
import type { Well } from "@shared/schema";

export default function NavigationHeader() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: userWells } = useQuery<Well[]>({
    queryKey: ['/api/wells/user'],
    enabled: isAuthenticated,
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/wells/user");
      return res.json();
    }
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      toast({
        title: "Logged out",
        description: "You've been successfully logged out.",
      });
      navigate("/auth");
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <>
      <nav className="bg-facebook-blue shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <i className="fas fa-tint text-white text-2xl mr-3"></i>
              <div>
                <h1 className="text-white text-xl font-bold">Genesis6:9</h1>
                <p className="text-blue-200 text-xs italic hidden sm:block">Pure Water.</p>
              </div>
            </div>
            <div className="hidden md:ml-10 md:flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <a href="/" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-dashboard">
                    Dashboard
                  </a>
                  <a href="/how-it-works" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-how-it-works">
                    How It Works
                  </a>
                  <a href="/treasury" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-treasury">
                    Treasury
                  </a>
                  <a href="/water-quality" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-water-quality">
                    Water Quality
                  </a>
                  <a href="/purchase" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-tokens">
                    Buy Tokens
                  </a>
                  <a href="/redeem" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-redeem">
                    Redeem
                  </a>
                  <a href="/token-history" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-token-history">
                    History
                  </a>
                </>
              ) : (
                <>
                  <a href="/how-it-works" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-how-it-works">
                    How It Works
                  </a>
                  <a href="/treasury" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-treasury">
                    Treasury
                  </a>
                  <a href="/water-quality" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-water-quality">
                    Water Quality
                  </a>
                </>
              )}
              <a href="/whitepaper" className="text-white hover:text-blue-200 px-3 py-2 rounded-md text-sm font-medium" data-testid="link-whitepaper">
                White Paper
              </a>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search wells, tokens..." 
                    className="bg-white rounded-full py-2 px-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    data-testid="input-search"
                  />
                  <i className="fas fa-search absolute right-3 top-2.5 text-gray-400"></i>
                </div>
                <button className="text-white hover:text-blue-200" data-testid="button-notifications">
                  <i className="fas fa-bell text-lg"></i>
                </button>
                <div className="relative">
                  <button className="flex items-center space-x-2 text-white hover:text-blue-200" data-testid="button-profile">
                    {(user as any)?.profileImageUrl ? (
                      <img 
                        src={(user as any).profileImageUrl} 
                        alt="Profile" 
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-blue-300 flex items-center justify-center">
                        <i className="fas fa-user text-sm"></i>
                      </div>
                    )}
                    <span className="hidden md:block">
                      {(user as any)?.firstName ? `${(user as any).firstName} ${(user as any).lastName}` : (user as any)?.email}
                    </span>
                  </button>
                </div>
                <WalletButton />
                <Button 
                  onClick={() => logoutMutation.mutate()}
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-facebook-blue"
                  disabled={logoutMutation.isPending}
                  data-testid="button-logout"
                >
                  {logoutMutation.isPending ? "Logging out..." : "Log Out"}
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => window.location.href = '/auth'}
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-facebook-blue"
                data-testid="button-login"
              >
                Log In
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
    <ModeIndicator />
    </>
  );
}
