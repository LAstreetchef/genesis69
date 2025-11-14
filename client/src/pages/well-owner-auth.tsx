import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { InsertUser, User } from "@shared/schema";
import landscapeImage from "@assets/waterwell_1760102273185.jpg";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Gift } from "lucide-react";

export default function WellOwnerAuth() {
  const [, navigate] = useLocation();
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  
  // Get referral code from URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const refCode = urlParams.get('ref');
  const [referralCode, setReferralCode] = useState(refCode || '');

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });
  
  // Validate referral code if provided
  const { data: referralValidation } = useQuery({
    queryKey: ['/api/referrals/validate', referralCode],
    queryFn: async () => {
      if (!referralCode) return { valid: false };
      const res = await fetch(`/api/referrals/validate/${referralCode}`);
      return res.json();
    },
    enabled: !!referralCode,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      return await res.json();
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Welcome back!",
        description: "You've successfully logged in.",
      });
      navigate("/well-register-guided");
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: InsertUser & { referralCode?: string }) => {
      const res = await apiRequest("POST", "/api/register", credentials);
      return await res.json();
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Welcome to Genesis 6:9!",
        description: referralCode && referralValidation?.valid 
          ? "Your account has been created! Your referrer will earn rewards when your well is verified."
          : "Your account has been created. Let's register your well.",
      });
      navigate("/well-register-guided");
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (!isLoading && user) {
      navigate("/well-register-guided");
    }
  }, [isLoading, user, navigate]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    // Include referral code if valid
    const payload = referralCode && referralValidation?.valid
      ? { ...signupData, referralCode }
      : signupData;
    registerMutation.mutate(payload);
  };

  return (
    <div 
      className="min-h-screen relative bg-cover bg-center p-4"
      style={{ backgroundImage: `url(${landscapeImage})` }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-70"></div>
      
      {/* Main content container */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen py-8 space-y-8">
        
        {/* Hero and Auth Grid */}
        <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
          {/* Hero Section - Simple Well Owner Messaging */}
          <div className="text-center md:text-left space-y-6 p-8 text-white">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="text-5xl">💧</div>
              <h1 className="text-4xl font-bold">Genesis 6:9</h1>
            </div>
            <h2 className="text-3xl font-bold text-green-200">
              Turn Your Well Into Income
            </h2>
            <p className="text-xl text-blue-200 font-medium">
              Join well owners earning from their water
            </p>
            
            <div className="space-y-4 text-left bg-white bg-opacity-20 backdrop-blur-sm p-6 rounded-lg shadow-lg">
              <h3 className="font-semibold text-xl mb-4">What You Get:</h3>
              <ul className="space-y-3 text-lg">
                <li className="flex items-start">
                  <span className="text-green-400 text-2xl mr-3">✓</span>
                  <span><strong>97% revenue share</strong> - You keep almost everything</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 text-2xl mr-3">✓</span>
                  <span><strong>Free to join</strong> - No upfront costs or fees</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 text-2xl mr-3">✓</span>
                  <span><strong>Bank deposits</strong> - Direct to your account</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 text-2xl mr-3">✓</span>
                  <span><strong>You control everything</strong> - Pause anytime</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Auth Forms */}
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Join Genesis 6:9</CardTitle>
              <CardDescription>Create a free account to register your well</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="signup" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signup" data-testid="tab-signup">Sign Up</TabsTrigger>
                  <TabsTrigger value="login" data-testid="tab-login">Log In</TabsTrigger>
                </TabsList>
                
                <TabsContent value="signup">
                  {referralCode && referralValidation?.valid && (
                    <Alert className="mb-4 bg-green-50 border-green-200">
                      <Gift className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        <strong>Referred by {referralValidation.referrerName}!</strong> You're joining through a referral - your friend will earn 100,000 tokens (~$56) when your well gets verified.
                      </AlertDescription>
                    </Alert>
                  )}
                  <form onSubmit={handleSignup} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-firstname">First Name</Label>
                        <Input
                          id="signup-firstname"
                          type="text"
                          placeholder="John"
                          value={signupData.firstName}
                          onChange={(e) => setSignupData({ ...signupData, firstName: e.target.value })}
                          required
                          data-testid="input-signup-firstname"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-lastname">Last Name</Label>
                        <Input
                          id="signup-lastname"
                          type="text"
                          placeholder="Smith"
                          value={signupData.lastName}
                          onChange={(e) => setSignupData({ ...signupData, lastName: e.target.value })}
                          required
                          data-testid="input-signup-lastname"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="your@email.com"
                        value={signupData.email}
                        onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                        required
                        data-testid="input-signup-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder="••••••••"
                        value={signupData.password}
                        onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                        required
                        data-testid="input-signup-password"
                      />
                      <p className="text-sm text-gray-500">Minimum 6 characters</p>
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-facebook-blue hover:bg-facebook-light-blue"
                      disabled={registerMutation.isPending}
                      data-testid="button-signup-submit"
                    >
                      {registerMutation.isPending ? "Creating Account..." : "Create Free Account"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="your@email.com"
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                        required
                        data-testid="input-login-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        required
                        data-testid="input-login-password"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-facebook-blue hover:bg-facebook-light-blue"
                      disabled={loginMutation.isPending}
                      data-testid="button-login-submit"
                    >
                      {loginMutation.isPending ? "Logging in..." : "Log In"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
