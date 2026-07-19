/**
 * Pure calculation helpers for turning a habit's list of completed
 * day-of-month numbers into the stats shown across the app (Dashboard
 * stat cards, per-row streaks in the habit grid, and the Habits page's
 * per-card mini stats). Kept as plain, dependency-free functions so
 * every screen that needs "current streak" or "completion %" shares the
 * exact same math instead of each re-implementing it slightly
 * differently.
 */

/** Percentage of elapsed days that were completed, 0-100. Returns 0 if there were no elapsed days yet. */
export function calculateCompletionPercentage(completedDays: number[], elapsedDays: number): number {
  if (elapsedDays <= 0) {
    return 0;
  }
  const completedWithinRange = completedDays.filter((day) => day <= elapsedDays).length;
  return Math.round((completedWithinRange / elapsedDays) * 100);
}

/** Consecutive completed days counting backward from `fromDay` (inclusive) down to day 1. */
export function calculateCurrentStreak(completedDays: number[], fromDay: number): number {
  const completedSet = new Set(completedDays);
  let streak = 0;
  for (let day = fromDay; day >= 1; day--) {
    if (!completedSet.has(day)) {
      break;
    }
    streak++;
  }
  return streak;
}

/** Longest run of consecutive completed days anywhere in a month of `daysInMonth` days. */
export function calculateBestStreak(completedDays: number[], daysInMonth: number): number {
  const completedSet = new Set(completedDays);
  let longest = 0;
  let current = 0;
  for (let day = 1; day <= daysInMonth; day++) {
    if (completedSet.has(day)) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }
  return longest;
}

/**
 * How many days of a given month should count toward "so far" stats:
 * all of them if the month is entirely in the past, none if it's
 * entirely in the future, otherwise up to (and including) today.
 */
export function elapsedDaysInMonth(year: number, month: number, daysInMonth: number, today: Date = new Date()): number {
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1;
  if (isCurrentMonth) {
    return today.getDate();
  }
  const isPastMonth = year < today.getFullYear() || (year === today.getFullYear() && month < today.getMonth() + 1);
  return isPastMonth ? daysInMonth : 0;
}
