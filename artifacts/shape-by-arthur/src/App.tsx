import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { useTheme } from '@/hooks/use-theme';

import Dashboard from '@/pages/dashboard';
import Workout from '@/pages/workout';
import Nutrition from '@/pages/nutrition';
import Progress from '@/pages/progress';
import Photos from '@/pages/photos';
import Habits from '@/pages/habits';
import Settings from '@/pages/settings';

const queryClient = new QueryClient();

// Apply dark class immediately to <html> before first render to avoid flash
(function initTheme() {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem('shape-theme');
    const theme = stored === 'light' ? 'light' : 'dark';
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }
})();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/workout" component={Workout} />
      <Route path="/nutrition" component={Nutrition} />
      <Route path="/progress" component={Progress} />
      <Route path="/photos" component={Photos} />
      <Route path="/habits" component={Habits} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppInner() {
  // Mount-level theme sync so Settings toggle is reactive
  useTheme();
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Router />
    </WouterRouter>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppInner />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
