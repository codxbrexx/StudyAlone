import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { DeviceProvider } from './context/DeviceContext';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { GlobalTimer } from './components/GlobalTimer';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoutes } from './routes/AppRoutes';
import { Toaster, toast } from './components/ui/sonner';
import { InstallAppPrompt } from './components/pwa/InstallAppPrompt';
import { offlineSyncService } from './services/mobile/offlineSyncService';

// Default staleTime is 0, which refetches every query on every component
// mount — e.g. Calendar re-fetching /tasks over the network each time it's
// opened, even seconds after the last visit. A short staleTime lets cached
// data render immediately while still revalidating in the background.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
    },
  },
});

const App = () => {
  useEffect(() => {
    const cleanup = offlineSyncService.init((syncedCount) => {
      toast.success(
        `${syncedCount} offline focus session${syncedCount > 1 ? 's' : ''} synchronized`
      );
    });
    return cleanup;
  }, []);

  return (
    <DeviceProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
          <AuthProvider>
            <GlobalTimer />
            <CookieConsentBanner />
            <InstallAppPrompt />
            <Toaster />
            <BrowserRouter>
              <ErrorBoundary>
                <AppRoutes />
              </ErrorBoundary>
            </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </DeviceProvider>
  );
};

export default App;
