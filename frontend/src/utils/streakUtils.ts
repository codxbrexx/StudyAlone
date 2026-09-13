export interface SessionItem {
  type?: string;
  startTime?: string | Date;
  clockIn?: string | Date;
  date?: string | Date;
  createdAt?: string | Date;
  duration?: number;
}

export interface StreakResult {
  current: number;
  longest: number;
  todayCompleted: boolean;
  weeklyActiveCount: number;
  focusDaysSet: Set<string>;
}

export function computeStreak(
  sessions: SessionItem[] = [],
  serverCurrentStreak = 1,
  serverLongestStreak = 1
): StreakResult {
  const focusDaysSet = new Set<string>();

  (sessions || []).forEach((s) => {
    const rawDate = s.startTime || s.clockIn || s.date || s.createdAt;
    if (
      rawDate &&
      (!s.type ||
        s.type === 'pomodoro' ||
        s.type === 'focus' ||
        s.type === 'session' ||
        s.type === 'work' ||
        s.type === 'clock')
    ) {
      const dateObj = new Date(rawDate);
      if (!isNaN(dateObj.getTime())) {
        focusDaysSet.add(dateObj.toLocaleDateString('en-CA'));
      }
    }
  });

  const today = new Date();
  const todayKey = today.toLocaleDateString('en-CA');
  const todayCompleted = focusDaysSet.has(todayKey);

  // Calculate current streak
  let current = 0;
  const cursor = new Date(today);

  // If today is not completed yet, check from yesterday to see if active streak is preserved
  if (!todayCompleted) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const key = cursor.toLocaleDateString('en-CA');
    if (focusDaysSet.has(key)) {
      current++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Factor in server-synced values and enforce Day 1 baseline (never show 0 to active user)
  current = Math.max(1, current, serverCurrentStreak || 1);

  // Calculate longest streak
  const sortedDates = Array.from(focusDaysSet)
    .map((d) => new Date(d).getTime())
    .sort((a, b) => a - b);

  let tempStreak = sortedDates.length > 0 ? 1 : 0;
  let longest = tempStreak;

  for (let i = 1; i < sortedDates.length; i++) {
    const diffDays = Math.round((sortedDates[i] - sortedDates[i - 1]) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      tempStreak++;
      longest = Math.max(longest, tempStreak);
    } else if (diffDays > 1) {
      tempStreak = 1;
    }
  }

  longest = Math.max(1, longest, current, serverLongestStreak || 1);

  // Calculate weekly active days
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  let weeklyActiveCount = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    if (focusDaysSet.has(d.toLocaleDateString('en-CA'))) {
      weeklyActiveCount++;
    }
  }

  return {
    current,
    longest,
    todayCompleted,
    weeklyActiveCount,
    focusDaysSet,
  };
}
