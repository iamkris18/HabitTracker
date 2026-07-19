import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** One entry in the sidebar's navigation list. */
interface NavItem {
  icon: string;
  label: string;
  route: string;
  disabled?:boolean;
}

/**
 * Left navigation sidebar for the authenticated dashboard shell.
 * <p>
 * On large screens it's a fixed static column (handled purely with
 * Bootstrap display utilities in the template). On small screens it
 * becomes a slide-in drawer: visibility is controlled by the
 * `isOpenMobile` input rather than Bootstrap's own Offcanvas JS, since
 * the project doesn't load the Bootstrap JS bundle - driving it from
 * Angular state keeps all the logic in one place and avoids depending
 * on jQuery-style DOM APIs inside an Angular app.
 */
@Component({
  selector: 'app-sidebar',
  imports: [NgFor, NgIf, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  /** Whether the mobile drawer version of the sidebar is currently visible. */
  @Input() isOpenMobile = false;

  /** Emitted when the mobile drawer should close (backdrop click or a nav link was chosen). */
  @Output() closeMobile = new EventEmitter<void>();

  /**
   * Static navigation items. "Dashboard" and "Habits" are functional,
   * real pages; "Calendar", "Statistics", and "Settings" are UI
   * placeholders for pages that don't exist yet.
   */
  // readonly navItems: NavItem[] = [
  //   { icon: 'bi-grid-1x2', label: 'Dashboard', route: '/dashboard' },
  //   { icon: 'bi-list-check', label: 'Habits', route: '/habits' },
  //   { icon: 'bi-calendar3', label: 'Calendar', route: '/dashboard1' },
  //   { icon: 'bi-bar-chart-line', label: 'Statistics', route: '/dashboard2' },
  //   { icon: 'bi-gear', label: 'Settings', route: '/dashboard3' },
  // ];


  readonly navItems: NavItem[] = [
  { icon: 'bi-grid-1x2', label: 'Dashboard', route: '/dashboard' },
  { icon: 'bi-list-check', label: 'Habits', route: '/habits' },
  { icon: 'bi-calendar3', label: 'Calendar', route: '/dashboard1', disabled: true },
  { icon: 'bi-bar-chart-line', label: 'Statistics', route: '/dashboard2', disabled: true },
  { icon: 'bi-gear', label: 'Settings', route: '/dashboard3', disabled: true },
];
  

  /** Called when a nav link is clicked - closes the mobile drawer, harmless on desktop. */
  onNavItemClick(): void {
    this.closeMobile.emit();
  }
}
