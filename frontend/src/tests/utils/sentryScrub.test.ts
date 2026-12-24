import { describe, expect, it } from 'vitest';
import { scrubBreadcrumb, scrubEvent } from '@/lib/sentry';

describe('sentry scrubbing', () => {
  it('removes query strings from request URLs and navigation breadcrumbs', () => {
    const event = scrubEvent({ type: undefined, request: { url: 'https://x.test/cb?code=secret' } });
    expect(event.request?.url).toBe('https://x.test/cb');

    const crumb = scrubBreadcrumb({ data: { from: '/cb?code=secret', to: '/a?b=1', url: '/c?d=1' } });
    expect(crumb.data).toEqual({ from: '/cb', to: '/a', url: '/c' });
  });
});
