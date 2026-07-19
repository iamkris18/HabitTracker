import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HabitRequestDto, HabitResponseDto, HabitSaveRequestDto } from './habit-api.models';

/**
 * Talks to the real Spring Boot habit endpoints
 * (GET/PUT /api/habits/{username}/{year}/{month}), replacing the mock
 * data the Dashboard previously generated locally.
 * <p>
 * Kept as a thin wrapper with no logic of its own - it only builds URLs
 * and delegates to HttpClient - so the Dashboard component stays the
 * single place that decides what to do with the data.
 */
@Injectable({
  providedIn: 'root',
})
export class HabitApiService {
  private readonly http = inject(HttpClient);

  // Matches the convention already used by HelloWorldApiService.
  private readonly API_URL = 'http://localhost:8080';

  /**
   * Fetches every habit a user has, along with which days of the given
   * month/year each one was completed on.
   *
   * @param username the user to load habits for
   * @param year calendar year, e.g. 2026
   * @param month calendar month, 1-12
   */
  getHabitsForMonth(username: string, year: number, month: number): Observable<HabitResponseDto[]> {
    const url = `${this.API_URL}/api/habits/${encodeURIComponent(username)}/${year}/${month}`;
    return this.http.get<HabitResponseDto[]>(url);
  }

  /**
   * Replaces a user's entire set of checkmarks for one month. Mirrors
   * the backend's full-month-replace semantics: send the complete
   * current state of every habit row, not just what changed.
   *
   * @param username the user the habits belong to
   * @param year calendar year, e.g. 2026
   * @param month calendar month, 1-12
   * @param habits the full list of habit rows currently shown
   */
  saveHabitsForMonth(
    username: string,
    year: number,
    month: number,
    habits: HabitRequestDto[]
  ): Observable<HabitResponseDto[]> {
    const url = `${this.API_URL}/api/habits/${encodeURIComponent(username)}/${year}/${month}`;
    const body: HabitSaveRequestDto = { habits };
    return this.http.put<HabitResponseDto[]>(url, body);
  }
}
