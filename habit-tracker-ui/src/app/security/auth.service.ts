
//Create a Context
//Put Some state in context
//share created context with other components

import { Injectable, computed, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  isAuthenticated = signal(true);
  username = signal('');

  /**
   * A simplified identity string used to scope locally-stored data
   * (habits, entries) to "the current user". Derived from the email's
   * local part (e.g. "krishna@habitly.app" -> "krishna") so it lines up
   * with the plain usernames used elsewhere (e.g. backend testing),
   * rather than every feature re-deriving this itself. Falls back to
   * 'guest' when logged out, so storage lookups never break on an
   * empty string.
   */
  userId = computed(() => this.username().split('@')[0] || 'krishna');

  login(username:string) {
    this.username.set(username)
    this.isAuthenticated.set(true);
  }

  logout() {
    this.username.set('');
    this.isAuthenticated.set(false);
  }
}
