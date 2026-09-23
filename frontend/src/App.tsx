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

const queryClient = new QueryClient();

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
        <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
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
