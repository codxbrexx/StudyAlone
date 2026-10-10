import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { initSentry } from './lib/sentry';

initSentry();

// NOTE: React StrictMode intentionally double-invokes renders and effects in
// development. This causes google.accounts.id.initialize() to fire twice,
// producing a GSI warning — so GoogleOAuthProvider is placed outside
// StrictMode's boundary, while everything inside <App /> still gets the
// double-invoke safety net. This comment used to describe that architecture
// without <StrictMode> actually being present anywhere in the tree — added
// it for real (see UI_UX_AUDIT_AND_FIXES.md): it would have surfaced the
// render-phase setState loop in NotesPage and the Rules-of-Hooks violation
// in LeaderboardModal during local development, well before a production
// build or an audit tool had to find them.
createRoot(document.getElementById('root')!).render(
  // GoogleOAuthProvider MUST be outside StrictMode.
  // StrictMode double-invokes effects in development, which causes
  // google.accounts.id.initialize() to fire twice → "[GSI_LOGGER]: initialize()
  // is called multiple times" warning. Keeping it outside avoids this entirely.
  <GoogleOAuthProvider
    clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'PLACEHOLDER_CLIENT_ID'}
  >
    <StrictMode>
      <App />
    </StrictMode>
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
