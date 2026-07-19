import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { HabitStorageService } from './habit-storage.service';
import { Habit, HabitCreateRequest, HabitFrequency, HabitTargetType, HabitUpdateRequest } from '../models/habit.model';
import { HabitEntry } from '../models/habit-entry.model';
import { BackendHabitCreateDto, BackendHabitDto, BackendHabitUpdateDto } from './backend-habit.models';

const API_URL = 'http://localhost:8080/api/habits';

/**
 * Real backend implementation of {@link HabitStorageService}, replacing
 * the earlier localStorage-based version. Every method now talks to the
 * Spring Boot + H2 API instead of the browser's local storage - this is
 * the swap the whole HabitStorageService abstraction was built for: no
 * component had to change, only app.config.ts's DI provider (see the
 * comment there) and this file.
 * <p>
 * The backend's habit id is a numeric `Long`; the frontend's Habit.id is
 * typed as `string` (kept string-typed for forward compatibility with
 * non-numeric ids, e.g. UUIDs). This service is the one place that
 * converts between the two, via {@link toHabit} and `Number(habitId)`.
 */
@Injectable()
export class HttpHabitStorageService implements HabitStorageService {
  private readonly http = inject(HttpClient);

  private readonly habitsSubject = new BehaviorSubject<Habit[]>([]);
  readonly habits$: Observable<Habit[]> = this.habitsSubject.asObservable();

  getHabits(userId: string): Observable<Habit[]> {
    // The backend's list endpoint is month-scoped (it doubles as the
    // Dashboard's data source), so a plain "give me all habits" call
    // uses the current month as a stand-in context. completedDays from
    // this particular response isn't used by callers of getHabits -
    // getEntriesForMonth is the method that returns real entry data.
    const today = new Date();
    return this.fetchMonth(userId, today.getFullYear(), today.getMonth() + 1).pipe(
      map((dtos) => dtos.map((dto) => this.toHabit(dto, userId)))
    );
  }

  createHabit(userId: string, request: HabitCreateRequest): Observable<Habit> {
    const body: BackendHabitCreateDto = { ...request };
    return this.http.post<BackendHabitDto>(`${API_URL}/${encodeURIComponent(userId)}`, body).pipe(
      map((dto) => this.toHabit(dto, userId)),
      tap(() => this.refreshHabitsSubject(userId))
    );
  }

  updateHabit(userId: string, habitId: string, request: HabitUpdateRequest): Observable<Habit> {
    const body: BackendHabitUpdateDto = { ...request };
    const url = `${API_URL}/${encodeURIComponent(userId)}/${habitId}`;
    return this.http.put<BackendHabitDto>(url, body).pipe(
      map((dto) => this.toHabit(dto, userId)),
      tap(() => this.refreshHabitsSubject(userId))
    );
  }

  deleteHabit(userId: string, habitId: string): Observable<void> {
    const url = `${API_URL}/${encodeURIComponent(userId)}/${habitId}`;
    return this.http.delete<void>(url).pipe(tap(() => this.refreshHabitsSubject(userId)));
  }

  getEntriesForMonth(userId: string, year: number, month: number): Observable<HabitEntry[]> {
    return this.fetchMonth(userId, year, month).pipe(
      map((dtos) => this.flattenToEntries(dtos, userId, year, month))
    );
  }

  toggleEntry(userId: string, habitId: string, date: string): Observable<HabitEntry> {
    const url = `${API_URL}/${encodeURIComponent(userId)}/${habitId}/entries/${date}`;
    // PUT with no body - the backend infers "toggle" purely from the URL.
    return this.http.put<BackendHabitDto>(url, {}).pipe(
      map((dto) => {
        const day = Number(date.slice(8, 10));
        const completed = dto.completedDays.includes(day);
        const entry: HabitEntry = {
          id: `${habitId}-${date}`,
          userId,
          habitId,
          date,
          completed,
          completedAt: completed ? new Date().toISOString() : null,
        };
        return entry;
      })
    );
  }

  /** Fetches one month's habits (with completedDays) from the backend - the single underlying call every other method builds on. */
  private fetchMonth(userId: string, year: number, month: number): Observable<BackendHabitDto[]> {
    const url = `${API_URL}/${encodeURIComponent(userId)}/${year}/${month}`;
    return this.http.get<BackendHabitDto[]>(url);
  }

  /** Re-fetches the user's habit list and pushes it into habits$, so components subscribed to it pick up the change without a manual refresh. */
  private refreshHabitsSubject(userId: string): void {
    this.getHabits(userId).subscribe({
      next: (habits) => this.habitsSubject.next(habits),
      // The action that triggered this refresh (create/update/delete)
      // already reported its own success/error to the user - a failure
      // here just means the list didn't get the latest snapshot pushed,
      // which the next page navigation will correct anyway.
      error: (err) => console.error('Failed to refresh habit list', err),
    });
  }

  /** Maps one backend habit DTO into the frontend's Habit model. */
  private toHabit(dto: BackendHabitDto, userId: string): Habit {
    return {
      id: dto.id.toString(),
      userId,
      name: dto.name,
      goal: dto.goal,
      color: dto.color,
      icon: dto.icon,
      category: dto.category,
      frequency: dto.frequency as HabitFrequency,
      targetType: dto.targetType as HabitTargetType,
      description: dto.description,
      createdDate: dto.createdDate,
      active: dto.active,
      displayOrder: dto.displayOrder,
    };
  }

  /**
   * Expands a month's worth of habit DTOs (each carrying a list of
   * completed day-numbers) into individual HabitEntry records - the
   * shape the rest of the app expects. The backend doesn't track a
   * separate id/completedAt per entry in this response shape, so those
   * are synthesized here (a stable composite id, and a null
   * completedAt) since no current UI code reads them.
   */
  private flattenToEntries(dtos: BackendHabitDto[], userId: string, year: number, month: number): HabitEntry[] {
    const entries: HabitEntry[] = [];
    for (const dto of dtos) {
      for (const day of dto.completedDays) {
        const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        entries.push({
          id: `${dto.id}-${date}`,
          userId,
          habitId: dto.id.toString(),
          date,
          completed: true,
          completedAt: null,
        });
      }
    }
    return entries;
  }
}
