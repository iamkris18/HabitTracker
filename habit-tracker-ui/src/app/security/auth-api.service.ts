import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse, LoginRequest, SignupRequest } from './auth.model';

const API_URL = 'http://localhost:8080/api/auth';

/**
 * Talks to the backend's signup/login endpoints. Kept as a thin wrapper
 * around HttpClient - it only builds requests and returns the raw
 * response - so components decide what to DO with a successful login
 * (e.g. calling AuthService.login() to update app-wide state), keeping
 * the "make the HTTP call" and "remember who's logged in" concerns
 * separate.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  private readonly http = inject(HttpClient);

  /**
   * Creates a new account.
   *
   * @param request the new account's email and password
   */
  signup(request: SignupRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/signup`, request);
  }

  /**
   * Logs in with an existing account's email and password.
   *
   * @param request the email and password to check
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/login`, request);
  }
}
