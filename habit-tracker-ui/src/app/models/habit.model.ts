/**
 * Domain models for the Habit Management module.
 * <p>
 * These are deliberately shaped to match what a future Spring Boot REST
 * API would return/accept (see the backend's HabitResponseDto /
 * HabitRequestDto for the fields that already exist server-side, and the
 * `Habbit` JPA entity). Extra fields below (icon, category, frequency,
 * etc.) don't exist on the backend yet, but keeping the frontend model
 * "ahead" of the backend like this means that when those fields ARE
 * added server-side, only HabitStorageService's HTTP implementation
 * needs to change - not every component that uses a Habit.
 */

/** How often a habit is expected to be done. */
export type HabitFrequency = 'daily' | 'weekdays' | 'weekends' | 'custom';

/** What kind of value counts as "done" for a habit. */
export type HabitTargetType = 'checkbox' | 'count' | 'duration';

/** A single habit definition, owned by a user. */
export interface Habit {
  id: string;
  userId: string;
  name: string;
  goal: string;
  color: string;
  icon: string;
  category: string;
  frequency: HabitFrequency;
  targetType: HabitTargetType;
  description: string;
  /** ISO date string (YYYY-MM-DD) the habit was created on. */
  createdDate: string;
  active: boolean;
  /** Controls manual ordering in lists/grids; lower shows first. */
  displayOrder: number;
}

/** Fields the user actually fills in when creating a habit - everything else is derived/assigned by the service. */
export interface HabitCreateRequest {
  name: string;
  goal: string;
  color: string;
  icon: string;
  category: string;
  frequency: HabitFrequency;
  targetType: HabitTargetType;
  description: string;
}

/** Same fields as create, all optional, plus the ability to flip active/inactive - used for edits. */
export interface HabitUpdateRequest extends Partial<HabitCreateRequest> {
  active?: boolean;
}

/** Curated categories offered in the habit form's dropdown. */
export const HABIT_CATEGORIES: string[] = [
  'Health',
  'Fitness',
  'Mindfulness',
  'Productivity',
  'Learning',
  'Finance',
  'Social',
  'Other',
];

/** Curated color swatches offered in the habit form's color picker. */
export const HABIT_COLOR_SWATCHES: string[] = [
  '#6c63ff', // brand purple
  '#28a745', // success green
  '#0d6efd', // primary blue
  '#fd7e14', // orange
  '#dc3545', // red
  '#20c997', // teal
  '#e83e8c', // pink
  '#6f42c1', // indigo
];

/** Curated Bootstrap Icons offered in the habit form's icon picker. */
export const HABIT_ICON_CHOICES: string[] = [
  'bi-person-walking',
  'bi-droplet',
  'bi-book',
  'bi-flower1',
  'bi-heart',
  'bi-moon-stars',
  'bi-cup-hot',
  'bi-bicycle',
  'bi-piggy-bank',
  'bi-pencil',
  'bi-music-note-beamed',
  'bi-emoji-smile',
  'bi-alarm',              // Wake up / Routine
  'bi-apple',              // Healthy eating
  'bi-tree',               // Nature
  'bi-lightbulb',          // Learning / Ideas
  'bi-laptop',             // Coding / Work
  'bi-camera',             // Photography
  'bi-controller',         // Gaming
  'bi-water',              // Hydration
  'bi-journal-text',       // Journaling
  'bi-lightning-charge',   // Energy / Workout
];
