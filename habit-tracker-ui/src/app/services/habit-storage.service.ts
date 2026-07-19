import { Observable } from 'rxjs';
import { Habit, HabitCreateRequest, HabitUpdateRequest } from '../models/habit.model';
import { HabitEntry } from '../models/habit-entry.model';

/**
 * The contract every part of the app depends on for reading/writing
 * habits and their daily entries - components never talk to localStorage
 * (or, later, HttpClient) directly, only to this abstraction.
 * <p>
 * It's declared as an `abstract class` rather than a TypeScript
 * `interface` specifically so it can be used as an Angular DI token (see
 * app.config.ts) - plain interfaces don't exist at runtime and can't be
 * injected. Every method returns an Observable, even though the current
 * {@link LocalHabitStorageService} implementation is fully synchronous
 * under the hood, so that call sites already look exactly like they
 * would against a real HTTP API. Swapping in an `HttpHabitStorageService`
 * later - the whole point of this abstraction - should require changing
 * the DI provider in app.config.ts and nothing else.
 */
export abstract class HabitStorageService {
  /** Live stream of the current user's habits - updates automatically after any create/update/delete. */
  abstract habits$: Observable<Habit[]>;

  /** One-shot fetch of a user's habits, ordered by displayOrder. */
  abstract getHabits(userId: string): Observable<Habit[]>;

  abstract createHabit(userId: string, request: HabitCreateRequest): Observable<Habit>;

  abstract updateHabit(userId: string, habitId: string, request: HabitUpdateRequest): Observable<Habit>;

  /** Deletes a habit AND all of its daily entries (mirrors the backend's cascade-delete design). */
  abstract deleteHabit(userId: string, habitId: string): Observable<void>;

  /** Fetches every completed entry, for every habit, within one calendar month. */
  abstract getEntriesForMonth(userId: string, year: number, month: number): Observable<HabitEntry[]>;

  /** Flips one habit's completion for one date: creates the entry if missing, removes it if already completed. */
  abstract toggleEntry(userId: string, habitId: string, date: string): Observable<HabitEntry>;
}
