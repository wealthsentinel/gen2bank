import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import AppPage from "@/pages/app";
import AdminPage from "@/pages/admin";
import OnboardingPage from "@/pages/app/onboarding";
import AdminOnboardingPage from "@/pages/admin/onboarding";
import AdminOnboardingDetailPage from "@/pages/admin/onboarding-detail";
import { AuthProvider } from "@/contexts/AuthContext";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/app" component={AppPage} />
      <Route path="/app/onboarding" component={OnboardingPage} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/admin/onboarding" component={AdminOnboardingPage} />
      <Route path="/admin/onboarding/:id" component={AdminOnboardingDetailPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark min-h-screen bg-background font-sans antialiased text-foreground">
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AuthProvider>
              <Router />
            </AuthProvider>
          </WouterRouter>
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
