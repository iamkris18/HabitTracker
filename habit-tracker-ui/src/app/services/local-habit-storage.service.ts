import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { HabitStorageService } from './habit-storage.service';
import { Habit, HabitCreateRequest, HabitUpdateRequest } from '../models/habit.model';
import { HabitEntry } from '../models/habit-entry.model';
import { generateId } from '../shared/utils/id-generator';

const HABITS_STORAGE_KEY = 'habitly.habits.v1';
const ENTRIES_STORAGE_KEY = 'habitly.habitEntries.v1';

/**
 * localStorage-backed implementation of {@link HabitStorageService}.
 * <p>
 * This is today's "database": habits and their daily entries are kept
 * as two flat JSON arrays in the browser's localStorage, read into
 * memory on construction and rewritten in full on every mutation. Every
 * public method still returns an Observable (via `of()`), so from the
 * outside this behaves exactly like an HTTP-backed service would - the
 * synchronous localStorage access is an implementation detail that
 * doesn't leak into how the rest of the app uses it.
 */
@Injectable()
export class LocalHabitStorageService implements HabitStorageService {
  private readonly habitsSubject = new BehaviorSubject<Habit[]>(this.readHabits());
  readonly habits$: Observable<Habit[]> = this.habitsSubject.asObservable();

  getHabits(userId: string): Observable<Habit[]> {
    return of(this.habitsForUser(this.habitsSubject.value, userId));
  }

  createHabit(userId: string, request: HabitCreateRequest): Observable<Habit> {
    const allHabits = this.readHabits();
    const userHabits = this.habitsForUser(allHabits, userId);

    const habit: Habit = {
      id: generateId(),
      userId,
      name: request.name.trim(),
      goal: request.goal.trim(),
      color: request.color,
      icon: request.icon,
      category: request.category,
      frequency: request.frequency,
      targetType: request.targetType,
      description: request.description?.trim() ?? '',
      createdDate: new Date().toISOString().slice(0, 10),
      active: true,
      // New habits go to the end of the user's current list.
      displayOrder: userHabits.length > 0 ? Math.max(...userHabits.map((h) => h.displayOrder)) + 1 : 0,
    };

    this.writeHabits([...allHabits, habit]);
    return of(habit);
  }

  updateHabit(userId: string, habitId: string, request: HabitUpdateRequest): Observable<Habit> {
    const allHabits = this.readHabits();
    const index = allHabits.findIndex((h) => h.id === habitId && h.userId === userId);
    if (index === -1) {
      return throwError(() => new Error(`Habit ${habitId} not found`));
    }

    const existing = allHabits[index];
    const updated: Habit = {
      ...existing,
      ...request,
      name: request.name !== undefined ? request.name.trim() : existing.name,
      goal: request.goal !== undefined ? request.goal.trim() : existing.goal,
      description: request.description !== undefined ? request.description.trim() : existing.description,
    };

    const nextHabits = [...allHabits];
    nextHabits[index] = updated;
    this.writeHabits(nextHabits);
    return of(updated);
  }

  deleteHabit(userId: string, habitId: string): Observable<void> {
    const remainingHabits = this.readHabits().filter((h) => !(h.id === habitId && h.userId === userId));
    this.writeHabits(remainingHabits);

    // Cascade: a deleted habit shouldn't leave orphaned entries behind,
    // mirroring the orphanRemoval cascade already set up on the backend.
    const remainingEntries = this.readEntries().filter((e) => !(e.habitId === habitId && e.userId === userId));
    this.writeEntries(remainingEntries);

    return of(void 0);
  }

  getEntriesForMonth(userId: string, year: number, month: number): Observable<HabitEntry[]> {
    const monthPrefix = this.monthPrefix(year, month);
    const entries = this.readEntries().filter(
      (e) => e.userId === userId && e.completed && e.date.startsWith(monthPrefix)
    );
    return of(entries);
  }

  toggleEntry(userId: string, habitId: string, date: string): Observable<HabitEntry> {
    const entries = this.readEntries();
    const index = entries.findIndex((e) => e.userId === userId && e.habitId === habitId && e.date === date);

    let result: HabitEntry;
    let nextEntries: HabitEntry[];

    if (index === -1) {
      // No entry yet for this day - mark it done.
      result = { id: generateId(), userId, habitId, date, completed: true, completedAt: new Date().toISOString() };
      nextEntries = [...entries, result];
    } else {
      // An entry already exists, which (given getEntriesForMonth only
      // ever returns completed=true rows) means it's currently
      // completed - toggling again means un-completing it. We remove
      // the row entirely rather than keeping a completed:false record,
      // matching the backend's "no row = not completed" design so the
      // two implementations stay conceptually identical.
      result = { ...entries[index], completed: false, completedAt: null };
      nextEntries = entries.filter((_, i) => i !== index);
    }

    this.writeEntries(nextEntries);
    return of(result);
  }

  private habitsForUser(habits: Habit[], userId: string): Habit[] {
    return habits
      .filter((h) => h.userId === userId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  private monthPrefix(year: number, month: number): string {
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  private readHabits(): Habit[] {
    return this.readJson<Habit[]>(HABITS_STORAGE_KEY, []);
  }

  private writeHabits(habits: Habit[]): void {
    this.writeJson(HABITS_STORAGE_KEY, habits);
    this.habitsSubject.next(habits);
  }

  private readEntries(): HabitEntry[] {
    return this.readJson<HabitEntry[]>(ENTRIES_STORAGE_KEY, []);
  }

  private writeEntries(entries: HabitEntry[]): void {
    this.writeJson(ENTRIES_STORAGE_KEY, entries);
  }

  /** Reads and parses a JSON array from localStorage, falling back to `fallback` if the key is missing or corrupt. */
  private readJson<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      // Corrupt/unexpected data shouldn't crash the app - start fresh instead.
      return fallback;
    }
  }

  private writeJson<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
}
