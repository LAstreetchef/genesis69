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
import { Droplets, TrendingUp, TrendingDown, Activity } from "lucide-react";
import type { InsertUser, User, NetworkAnalytics, PriceHistory } from "@shared/schema";
import landscapeImage from "@assets/waterwell_1760102273185.jpg";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import NavigationHeader from "@/components/navigation-header";

export default function AuthPage() {
  const [, navigate] = useLocation();
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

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

  // Fetch market data
  const { data: analytics } = useQuery<NetworkAnalytics>({
    queryKey: ["/api/network/analytics"],
  });

  const { data: priceHistory } = useQuery<PriceHistory[]>({
    queryKey: ["/api/network/price-history/7"],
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
      navigate("/");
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
    mutationFn: async (credentials: InsertUser) => {
      const res = await apiRequest("POST", "/api/register", credentials);
      return await res.json();
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Welcome to Genesis6:9!",
        description: "Your account has been created successfully.",
      });
      navigate("/");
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
      navigate("/");
    }
  }, [isLoading, user, navigate]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(signupData);
  };

  return (
    <>
      <NavigationHeader />
      <div 
        className="min-h-screen relative bg-cover bg-center p-4"
        style={{ backgroundImage: `url(${landscapeImage})` }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
      
      {/* Main content container - flex column */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen py-8 space-y-8">
        
        {/* Hero and Login Grid */}
        <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
          {/* Hero Section */}
          <div className="text-center md:text-left space-y-6 p-8 text-white">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <Droplets className="w-12 h-12 text-blue-300" />
              <h1 className="text-4xl font-bold">Genesis6:9</h1>
            </div>
            <h2 className="text-3xl font-bold text-green-200">
              RWA Token - Buy - Sell - Redeem
            </h2>
            <p className="text-lg text-blue-200 font-medium">
              1 token = 1 ounce of verified spring water
            </p>
            <p className="text-xl md:text-2xl text-yellow-200 font-semibold">
              Water begins as judgment (Genesis 6:9)
            </p>
          </div>

          {/* Auth Forms */}
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
              <CardDescription>Create an account or sign in to continue</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login" data-testid="tab-login">Login</TabsTrigger>
                  <TabsTrigger value="signup" data-testid="tab-signup">Sign Up</TabsTrigger>
                </TabsList>
                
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
                      className="w-full"
                      disabled={loginMutation.isPending}
                      data-testid="button-login-submit"
                    >
                      {loginMutation.isPending ? "Logging in..." : "Log In"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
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
                          data-testid="input-signup-firstname"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-lastname">Last Name</Label>
                        <Input
                          id="signup-lastname"
                          type="text"
                          placeholder="Doe"
                          value={signupData.lastName}
                          onChange={(e) => setSignupData({ ...signupData, lastName: e.target.value })}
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
                      <p className="text-xs text-gray-500">Minimum 6 characters</p>
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={registerMutation.isPending}
                      data-testid="button-signup-submit"
                    >
                      {registerMutation.isPending ? "Creating account..." : "Create Account"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Market Stats & Chart Section */}
        <div className="w-full max-w-6xl">
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-6 text-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Current Price */}
              <div className="text-center" data-testid="stat-current-price">
                <div className="text-sm opacity-80 mb-1">Current Price</div>
                <div className="text-3xl font-bold">
                  ${analytics?.currentPrice ? Number(analytics.currentPrice).toFixed(6) : '0.001000'}
                </div>
                <div className="flex items-center justify-center mt-2">
                  {(analytics?.priceChange24h ?? 0) >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-400 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400 mr-1" />
                  )}
                  <span className={`text-sm ${(analytics?.priceChange24h ?? 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {(analytics?.priceChange24h ?? 0) >= 0 ? '+' : ''}{(analytics?.priceChange24h ?? 0).toFixed(1)}% (24h)
                  </span>
                </div>
              </div>

              {/* 24h Volume */}
              <div className="text-center" data-testid="stat-volume">
                <div className="text-sm opacity-80 mb-1">24h Volume</div>
                <div className="text-3xl font-bold">
                  ${analytics?.tokenVolume24h ? Number(analytics.tokenVolume24h).toLocaleString() : '0'}
                </div>
                <div className="flex items-center justify-center mt-2">
                  <Activity className="w-4 h-4 text-blue-400 mr-1" />
                  <span className="text-sm text-blue-400">
                    {analytics?.totalWells || 0} Active Wells
                  </span>
                </div>
              </div>

              {/* Total Supply */}
              <div className="text-center" data-testid="stat-supply">
                <div className="text-sm opacity-80 mb-1">Circulating Supply</div>
                <div className="text-3xl font-bold">
                  {analytics?.totalSupply ? Number(analytics.totalSupply).toLocaleString() : '0'}
                </div>
                <div className="flex items-center justify-center mt-2">
                  <Droplets className="w-4 h-4 text-cyan-400 mr-1" />
                  <span className="text-sm text-cyan-400">G69 Tokens</span>
                </div>
              </div>
            </div>

            {/* Price Chart */}
            {priceHistory && priceHistory.length > 0 && (
              <div className="mt-4" data-testid="price-chart">
                <h3 className="text-lg font-semibold mb-3 text-center">7-Day Price Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart 
                    data={priceHistory.slice().reverse().map((item) => ({
                      date: item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '',
                      price: Number(item.price)
                    }))}
                    margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                  >
                    <XAxis 
                      dataKey="date" 
                      stroke="rgba(255, 255, 255, 0.6)"
                      tick={{ fill: 'rgba(255, 255, 255, 0.8)' }}
                    />
                    <YAxis 
                      stroke="rgba(255, 255, 255, 0.6)"
                      tick={{ fill: 'rgba(255, 255, 255, 0.8)' }}
                      tickFormatter={(value) => `$${value.toFixed(4)}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                      formatter={(value: number) => [`$${value.toFixed(4)}`, 'Price']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#34d399" 
                      strokeWidth={3}
                      dot={{ fill: '#34d399', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
