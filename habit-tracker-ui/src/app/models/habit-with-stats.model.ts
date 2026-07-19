import { Habit } from './habit.model';

/**
 * A Habit combined with computed, month-specific view data. This is a
 * presentation-layer model only - nothing in here is persisted, it's
 * assembled fresh by the Dashboard from a Habit plus that month's
 * HabitEntry records every time the selected month changes or an entry
 * is toggled.
 */
export interface HabitWithStats extends Habit {
  /** Day-of-month numbers (1-31) completed in the currently viewed month. */
  completedDays: number[];
  /** Consecutive completed days counting back from today (or month-end for past months). */
  currentStreak: number;
  /** Percentage of elapsed days in the viewed month that were completed, 0-100. */
  completionPercentage: number;
}
