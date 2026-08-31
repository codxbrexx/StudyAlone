import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { GoogleOAuthProvider } from '@react-oauth/google';

// NOTE: React StrictMode intentionally double-mounts components in development.
// This causes google.accounts.id.initialize() to fire twice, producing a GSI
// warning. GoogleOAuthProvider is placed outside StrictMode to prevent this.
createRoot(document.getElementById('root')!).render(
  <GoogleOAuthProvider
    clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'PLACEHOLDER_CLIENT_ID'}
  >
    <App />
  </GoogleOAuthProvider>
);

// Register Service Worker in production, unregister in development
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => console.log('SW registered: ', reg))
        .catch((err) => console.log('SW registration failed: ', err));
    } else {
      // In Dev, unregister any existing service workers to prevent caching Vite assets
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
          console.log('SW unregistered for development');
        }
      });
    }
  });
}
