
//Create a Context
//Put Some state in context
//share created context with other components

import { Injectable, computed, signal } from '@angular/core';

/**
 * Key used to persist the logged-in user's email in localStorage.
 * Kept as a single constant so the "save" and "restore" code below
 * can't accidentally drift apart and use two different key strings.
 */
const CURRENT_USER_STORAGE_KEY = 'habitly.currentUser';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  isAuthenticated = signal(false);
  username = signal('');

  /**
   * A simplified identity string used to scope locally-stored/backend
   * data (habits, entries) to "the current user". Derived from the
   * email's local part (e.g. "krishna@habitly.app" -> "krishna") to
   * match the username the backend's habit endpoints expect. Falls back
   * to 'guest' when logged out, so storage lookups never break on an
   * empty string.
   */
  userId = computed(() => this.username().split('@')[0] || 'guest');

  /**
   * Restores the logged-in session from localStorage, if there is one.
   * <p>
   * WHY THIS FIXES THE "refresh logs you out" BUG:
   * AuthService is a singleton (providedIn: 'root'), so this
   * constructor runs exactly ONCE - the very first time anything in the
   * app injects AuthService, which happens very early during bootstrap,
   * before any component has rendered. On a full page refresh, the
   * ENTIRE Angular application (and all its in-memory state, including
   * these signals) is destroyed and recreated from scratch - a refresh
   * is not like navigating between routes, it's a brand new page load.
   * Without this constructor, `isAuthenticated`/`username` would always
   * restart at their initial values (false / ''), because nothing was
   * asking localStorage what the state used to be. Reading it here,
   * synchronously, before the app's first render, is what makes the
   * user still appear logged in immediately after a refresh.
   */
  constructor() {
    const savedEmail = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (savedEmail) {
      this.username.set(savedEmail);
      this.isAuthenticated.set(true);
    }
  }

  /**
   * Marks the given email as logged in, both in memory (so the current
   * page updates immediately) and in localStorage (so a future refresh
   * can restore it via the constructor above).
   */
  login(username: string) {
    this.username.set(username);
    this.isAuthenticated.set(true);
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, username);
  }

  /** Clears both the in-memory session and the persisted one, so a refresh after logout correctly stays logged out. */
  logout() {
    this.username.set('');
    this.isAuthenticated.set(false);
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  }
}
