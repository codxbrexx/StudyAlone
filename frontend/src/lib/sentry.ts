import * as Sentry from '@sentry/react';

let initialized = false;

// Inert unless VITE_SENTRY_DSN is set, so local dev and tests never need it.
export const initSentry = () => {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || initialized) {
    return;
  }

  const stripQuery = (value: string) => value.split('?')[0];

  // sendDefaultPii defaults to false; no need to set it explicitly.
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    beforeSend(event) {
      if (event.request?.url) {
        event.request.url = stripQuery(event.request.url);
      }
      return event;
    },
    beforeBreadcrumb(breadcrumb) {
      // Navigation breadcrumbs keep the full path+query (e.g. an OAuth
      // ?code=... callback) — strip it before it leaves the browser.
      if (breadcrumb.data?.to) breadcrumb.data.to = stripQuery(breadcrumb.data.to);
      if (breadcrumb.data?.from) breadcrumb.data.from = stripQuery(breadcrumb.data.from);
      if (breadcrumb.data?.url) breadcrumb.data.url = stripQuery(breadcrumb.data.url);
      return breadcrumb;
    },
  });

  initialized = true;
};

export const captureException = (error: unknown, extra?: Record<string, unknown>) => {
  if (!initialized) {
    return;
  }
  Sentry.captureException(error, extra ? { extra } : undefined);
};
