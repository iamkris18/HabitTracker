/**
 * A single day's completion record for a single habit.
 * <p>
 * Mirrors the shape a future `HabitEntryDto` would have on the backend
 * (which already has a matching `HabbitEntry` JPA entity - see the
 * Spring Boot project). Modeling it as its own record, separate from
 * the Habit itself, is what lets a habit have a full daily history
 * without the Habit object growing an ever-larger array of dates.
 */
export interface HabitEntry {
  id: string;
  userId: string;
  habitId: string;
  /** ISO date string (YYYY-MM-DD) this entry is for. */
  date: string;
  completed: boolean;
  /** ISO timestamp of when this entry was marked complete, or null if it isn't. */
  completedAt: string | null;
}
