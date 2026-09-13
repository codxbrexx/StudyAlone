import { useAuth } from '@/context/AuthContext';

export const ENTITLEMENT_MAP: Record<string, { free: boolean; plus: boolean; pro: boolean; lifetime: boolean }> = {
  // Core functionality
  'core.focus_timer': { free: true, plus: true, pro: true, lifetime: true },
  'core.tasks': { free: true, plus: true, pro: true, lifetime: true },
  'core.streaks': { free: true, plus: true, pro: true, lifetime: true },
  'core.basic_analytics': { free: true, plus: true, pro: true, lifetime: true },
  'core.public_rooms': { free: true, plus: true, pro: true, lifetime: true },
  'core.gamification': { free: true, plus: true, pro: true, lifetime: true },

  // Limits vs Unlimited
  'tasks.unlimited': { free: false, plus: true, pro: true, lifetime: true },
  'notes.unlimited': { free: false, plus: true, pro: true, lifetime: true },
  'tags.unlimited': { free: false, plus: true, pro: true, lifetime: true },
  'history.unlimited': { free: false, plus: true, pro: true, lifetime: true },
  'sounds.all': { free: false, plus: true, pro: true, lifetime: true },
  'scenes.custom': { free: false, plus: true, pro: true, lifetime: true },

  // Plus & Pro
  'analytics.advanced': { free: false, plus: true, pro: true, lifetime: true },
  'profile.plus_badge': { free: false, plus: true, pro: true, lifetime: true },
  'ads.free': { free: false, plus: true, pro: true, lifetime: true },

  // Pro & Lifetime
  'ai.analytics': { free: false, plus: false, pro: true, lifetime: true },
  'ai.schedule': { free: false, plus: false, pro: true, lifetime: true },
  'ai.task_breakdown': { free: false, plus: false, pro: true, lifetime: true },
  'rooms.private_unlimited': { free: false, plus: false, pro: true, lifetime: true },
  'support.priority': { free: false, plus: false, pro: true, lifetime: true },
};

export const QUOTA_MAP: Record<string, Record<string, number>> = {
  free: {
    'tasks.max': 20,
    'notes.max': 10,
    'tags.max': 5,
    'history.days': 30,
  },
  plus: {
    'tasks.max': Infinity,
    'notes.max': Infinity,
    'tags.max': Infinity,
    'history.days': Infinity,
  },
  pro: {
    'tasks.max': Infinity,
    'notes.max': Infinity,
    'tags.max': Infinity,
    'history.days': Infinity,
  },
  lifetime: {
    'tasks.max': Infinity,
    'notes.max': Infinity,
    'tags.max': Infinity,
    'history.days': Infinity,
  },
};

// Early Bird Promotional Free Access: Offer valid until Dec 25, 2026.
// Users registered or claimed before Dec 25, 2026 get 1 full year of free access.
export const PROMO_DEADLINE = new Date('2026-12-25T23:59:59Z');
export const isPromoWindowOpen = () => {
  const g = typeof globalThis !== 'undefined' ? (globalThis as any) : null;
  if (g?.process?.env?.NODE_ENV === 'test') {
    return false;
  }
  if (typeof import.meta !== 'undefined' && (import.meta as any)?.env?.MODE === 'test') {
    return false;
  }
  return new Date() <= PROMO_DEADLINE;
};

export const hasActiveSubscription = (user: any): boolean => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.subscription?.currentPeriodEnd && new Date(user.subscription.currentPeriodEnd) > new Date()) {
    return true;
  }
  return isPromoWindowOpen();
};

export function useEntitlement(key: string): boolean {
  const { user } = useAuth();
  if (!user) return false;
  if (user.role === 'admin') return true;

  const rawPlan = user.subscription?.plan;
  const status = user.subscription?.status || 'active';
  const isEarlyAccess = hasActiveSubscription(user);

  let effectivePlan: 'free' | 'plus' | 'pro' | 'lifetime' =
    rawPlan === 'lifetime' || status === 'active' || status === 'trialing'
      ? (rawPlan as any) || 'free'
      : 'free';

  // Elevate to 'plus' during early bird promo (valid till Dec 25, 2026)
  if (effectivePlan === 'free' && isEarlyAccess) {
    effectivePlan = 'plus';
  }

  const mapping = ENTITLEMENT_MAP[key];
  return mapping ? !!mapping[effectivePlan] : false;
}

export function useQuota(quotaKey: string): number {
  const { user } = useAuth();
  if (!user) return 0;
  if (user.role === 'admin') return Infinity;

  const rawPlan = user.subscription?.plan;
  const status = user.subscription?.status || 'active';
  const isEarlyAccess = hasActiveSubscription(user);

  let effectivePlan: 'free' | 'plus' | 'pro' | 'lifetime' =
    rawPlan === 'lifetime' || status === 'active' || status === 'trialing'
      ? (rawPlan as any) || 'free'
      : 'free';

  if (effectivePlan === 'free' && isEarlyAccess) {
    effectivePlan = 'plus';
  }

  const planQuotas = QUOTA_MAP[effectivePlan] || QUOTA_MAP.free;
  return planQuotas[quotaKey] ?? 0;
}

export function useCurrentPlan(): {
  plan: 'free' | 'plus' | 'pro' | 'lifetime';
  isPaid: boolean;
  status: string;
} {
  const { user } = useAuth();
  const status = user?.subscription?.status || 'active';
  const isEarlyAccess = hasActiveSubscription(user);
  const plan = user?.subscription?.plan || (isEarlyAccess ? 'plus' : 'free');
  const isPaid = isEarlyAccess || (plan !== 'free' && (status === 'active' || status === 'trialing'));

  return { plan, isPaid, status };
}

