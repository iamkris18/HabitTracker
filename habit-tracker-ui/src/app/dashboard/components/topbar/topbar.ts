import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';

/**
 * Dashboard top bar: welcome message, month navigation, and the user
 * profile menu. Entirely presentational and event-driven - all of the
 * actual month/logout logic lives in the parent Dashboard component,
 * this component only emits what happened.
 */
@Component({
  selector: 'app-topbar',
  imports: [NgIf],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css',
})
export class Topbar {
  /** Display name shown in the welcome message and avatar initial. */
  @Input({ required: true }) username = '';

  /** Human-readable label for the month currently being viewed, e.g. "July 2026". Ignored when showMonthSelector is false. */
  @Input() monthLabel = '';

  /** Whether to show the month navigation controls - false on pages (like Habits) that aren't month-scoped. */
  @Input() showMonthSelector = true;

  @Output() previousMonth = new EventEmitter<void>();
  @Output() nextMonth = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  /** Emitted when the hamburger button (visible only on small screens) is tapped. */
  @Output() toggleSidebar = new EventEmitter<void>();

  /** Local UI state for the profile dropdown - closed by clicking the backdrop or Logout. */
  isProfileMenuOpen = false;

  toggleProfileMenu(): void {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  closeProfileMenu(): void {
    this.isProfileMenuOpen = false;
  }

  onLogoutClick(): void {
    this.closeProfileMenu();
    this.logout.emit();
  }

  /** First letter of the username, used as a simple avatar placeholder. */
  get avatarInitial(): string {
    return this.username ? this.username.charAt(0).toUpperCase() : '?';
  }
}
