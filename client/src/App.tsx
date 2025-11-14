import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useMemo } from "react";
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { RPC_ENDPOINT } from '@/lib/solana';
import '@solana/wallet-adapter-react-ui/styles.css';
import Home from "@/pages/home";
import Checkout from "@/pages/checkout";
import Voting from "@/pages/voting";
import WellRegister from "@/pages/well-register";
import TokenPurchase from "@/pages/token-purchase";
import TokenRedemption from "@/pages/token-redemption";
import TokenHistory from "@/pages/token-history";
import HowItWorks from "@/pages/how-it-works";
import WellOwnerSignup from "@/pages/well-owner-signup";
import RWAGenesis69 from "@/pages/rwa-genesis69";
import Whitepaper from "@/pages/whitepaper";
import AuthPage from "@/pages/auth-page";
import WellOwnerAuth from "@/pages/well-owner-auth";
import WellRegisterGuided from "@/pages/well-register-guided";
import AdminInit from "@/pages/admin-init";
import DEXTrade from "@/pages/dex-trade";
import RedemptionPayouts from "@/pages/redemption-payouts";
import WellProfile from "@/pages/well-profile";
import WellDashboard from "@/pages/well-dashboard";
import BuyWater from "@/pages/buy-water";
import ConsumerSuccess from "@/pages/consumer-success";
import AtmIntegrationDocs from "@/pages/atm-integration-docs";
import GenesisWell from "@/pages/genesis-well";
import Treasury from "@/pages/treasury";
import WaterQuality from "@/pages/water-quality";
import AdminQualityTests from "@/pages/admin-quality-tests";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes - always accessible */}
      <Route path="/how-it-works" component={HowItWorks} />
      <Route path="/whitepaper" component={Whitepaper} />
      <Route path="/RWAGenesis69" component={RWAGenesis69} />
      <Route path="/rwa-genesis69" component={RWAGenesis69} />
      <Route path="/genesis-well" component={GenesisWell} />
      <Route path="/treasury" component={Treasury} />
      <Route path="/water-quality" component={WaterQuality} />
      <Route path="/buy-water" component={BuyWater} />
      <Route path="/consumer/success" component={ConsumerSuccess} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/well-owner-auth" component={WellOwnerAuth} />
      <Route path="/admin/init" component={AdminInit} />
      <Route path="/admin/quality-tests" component={AdminQualityTests} />
      <Route path="/wells/:id" component={WellProfile} />
      <Route path="/atm-integration-docs" component={AtmIntegrationDocs} />
      <Route path="/checkout" component={Checkout} />
      
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={AuthPage} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/dashboard" component={Home} />
          <Route path="/purchase" component={TokenPurchase} />
          <Route path="/token-purchase" component={TokenPurchase} />
          <Route path="/redeem" component={TokenRedemption} />
          <Route path="/token-redemption" component={TokenRedemption} />
          <Route path="/token-history" component={TokenHistory} />
          <Route path="/dex-trade" component={DEXTrade} />
          <Route path="/well-dashboard" component={WellDashboard} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Solana wallet configuration
  const endpoint = useMemo(() => RPC_ENDPOINT, []);
  const wallets = useMemo(() => [], []); // Auto-detect wallets

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </QueryClientProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default App;
