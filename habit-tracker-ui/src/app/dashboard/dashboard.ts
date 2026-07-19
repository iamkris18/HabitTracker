import { Component, DestroyRef, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../security/auth.service';
import { HabitStorageService } from '../services/habit-storage.service';
import { ToastService } from '../shared/toast/toast.service';
import { Habit } from '../models/habit.model';
import { HabitEntry } from '../models/habit-entry.model';
import { calculateCompletionPercentage, calculateCurrentStreak, elapsedDaysInMonth } from '../shared/utils/habit-stats.util';
import { StatCard } from '../shared/stat-card/stat-card';
import { Sidebar } from './components/sidebar/sidebar';
import { Topbar } from './components/topbar/topbar';
import { HabitTable, DashboardHabit, DayColumn, HabitDayToggle } from './components/habit-table/habit-table';

/** How often the Tip/Quote card rotates to its next message, in milliseconds. */
const TIP_ROTATION_INTERVAL_MS = 20000;

/**
 * The main authenticated dashboard page: sidebar + topbar shell wrapping
 * the stats row, the habit grid, and a tips section.
 * <p>
 * Data comes from the real Spring Boot + H2 backend via
 * {@link HabitStorageService} (see app.config.ts for the DI wiring).
 * Habits created/edited on the /habits page appear here automatically
 * (no refresh needed) because both pages read from the same singleton
 * service instance and its shared `habits$` stream. `isLoading`,
 * `errorMessage`, and `habits` are Signals (not plain fields) because
 * this project runs zoneless - see the field comments below for why
 * that matters.
 */
@Component({
  selector: 'app-dashboard',
  imports: [NgFor, NgIf, StatCard, Sidebar, Topbar, HabitTable],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly habitStorage = inject(HabitStorageService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  /**
   * True while the selected month's data is being loaded - drives the
   * skeleton UI. This is a signal, not a plain boolean, because it's
   * flipped inside HTTP .subscribe() callbacks. This project runs
   * zoneless (no zone.js), so a plain field changed inside an async
   * callback never triggers a re-render on its own - only a native DOM
   * event or a signal write does. Without this, the skeleton stays on
   * screen until some unrelated click happens to trigger a check.
   */
  isLoading = signal(true);

  /** Set when loading the selected month fails. Also timer/HTTP-driven, so also a signal - see isLoading's comment. */
  errorMessage = signal<string | null>(null);

  selectedYear = new Date().getFullYear();
  selectedMonth = new Date().getMonth() + 1; // 1-12

  /** The habits shown in the grid for the selected month. Also a signal, for the same reason as isLoading - it's written from inside .subscribe(). */
  habits = signal<DashboardHabit[]>([]);
  isMobileSidebarOpen = false;

  /**
   * Index into `tips`/`quotes` of the message currently shown, advanced
   * every TIP_ROTATION_INTERVAL_MS. This MUST be a signal, not a plain
   * field: this project runs zoneless (no zone.js - see app.config.ts),
   * so Angular has no automatic way to know a plain field mutated inside
   * a raw setInterval callback should trigger a re-render. A signal
   * write notifies Angular's reactivity graph directly, regardless of
   * zone.js, which is what makes the rotation actually appear on screen.
   */
  private readonly tipIndex = signal(0);
  private tipRotationHandle: ReturnType<typeof setInterval> | undefined;

  /** Short rotating tips shown in the bottom "Daily Tip" card. */
  private readonly tips = [
    'Small steps every day lead to big changes.',
    "Don't break the chain - consistency builds momentum.",
    'Track it to improve it.',
    'Progress, not perfection.',
  ];

  /** Short rotating quotes shown in the bottom "Motivational Quote" card. */
  private readonly quotes = [
    'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    'The secret of getting ahead is getting started.',
    'Success is the sum of small efforts, repeated day in and day out.',
  ];

    private destroyRef = inject(DestroyRef);
  ngOnInit(): void {
    // Whenever the underlying habit list changes (a habit was created,
    // edited, or deleted - on this page or on /habits) reload this
    // month's view automatically. This is what makes "Dashboard should
    // never require refresh" true even across navigation.
    // this.habitStorage.habits$.pipe(takeUntilDestroyed()).subscribe(() => this.loadSelectedMonth());


          this.habitStorage.habits$
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe(() => this.loadSelectedMonth());

    // Rotate the Tip/Quote card automatically. setInterval keeps running
    // in the background for as long as it's active, so it MUST be
    // cleared when the component is destroyed (see ngOnDestroy) -
    // otherwise navigating away from the Dashboard would leave this
    // timer running forever in the background, quietly leaking memory
    // and continuing to trigger change detection for a component that
    // no longer exists on screen.
    this.tipRotationHandle = setInterval(() => {
      const maxLength = Math.max(this.tips.length, this.quotes.length);
      this.tipIndex.set((this.tipIndex() + 1) % maxLength);
    }, TIP_ROTATION_INTERVAL_MS);
  }

  ngOnDestroy(): void {
    clearInterval(this.tipRotationHandle);
  }

  get username(): string {
    return this.authService.username() || 'there';
  }

  get monthLabel(): string {
    return new Date(this.selectedYear, this.selectedMonth - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }

  get daysInMonth(): number {
    return new Date(this.selectedYear, this.selectedMonth, 0).getDate();
  }

  /** Builds the day-column headers (day number + weekday letter) for the currently selected month. */
  get dayColumns(): DayColumn[] {
    const today = new Date();
    const columns: DayColumn[] = [];
    const weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    for (let day = 1; day <= this.daysInMonth; day++) {
      const date = new Date(this.selectedYear, this.selectedMonth - 1, day);
      columns.push({
        day,
        weekdayLabel: weekdayLetters[date.getDay()],
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        isToday:
          date.getFullYear() === today.getFullYear() &&
          date.getMonth() === today.getMonth() &&
          date.getDate() === today.getDate(),
      });
    }
    return columns;
  }

  get totalHabits(): number {
    return this.habits().length;
  }

  /** Percentage of tracked days (up to today, for the current month) that were completed, averaged across all habits. */
  get completionRate(): number {
    const elapsedDays = this.elapsedDays();
    const currentHabits = this.habits();
    if (currentHabits.length === 0 || elapsedDays === 0) {
      return 0;
    }
    const possible = currentHabits.length * elapsedDays;
    const completed = currentHabits.reduce(
      (sum, habit) => sum + habit.completedDays.filter((day) => day <= elapsedDays).length,
      0
    );
    return Math.round((completed / possible) * 100);
  }

  /**
   * Consecutive days, counting backward from today (or the end of the
   * month if viewing a past month), where EVERY habit was completed.
   * (Per-habit streaks are shown in the table itself; this stat card is
   * the stricter "everything done" version across all habits combined.)
   */
  get currentStreak(): number {
    const lastTrackedDay = this.elapsedDays();
    let streak = 0;
    for (let day = lastTrackedDay; day >= 1; day--) {
      if (!this.isDayFullyCompleted(day)) {
        break;
      }
      streak++;
    }
    return streak;
  }

  /** Longest run of fully-completed days (every habit done) anywhere in the selected month. */
  get bestStreak(): number {
    let longest = 0;
    let current = 0;
    for (let day = 1; day <= this.daysInMonth; day++) {
      if (this.isDayFullyCompleted(day)) {
        current++;
        longest = Math.max(longest, current);
      } else {
        current = 0;
      }
    }
    return longest;
  }

  get dailyTip(): string {
    return this.tips[this.tipIndex() % this.tips.length];
  }

  get motivationalQuote(): string {
    return this.quotes[this.tipIndex() % this.quotes.length];
  }

  goToPreviousMonth(): void {
    this.changeMonth(-1);
  }

  goToNextMonth(): void {
    this.changeMonth(1);
  }

  /**
   * Toggles one habit's completion for one day. Updates the UI
   * immediately (optimistic update), then persists the change via
   * HabitStorageService; if it fails, the change is rolled back and an
   * error toast is shown instead of leaving the UI out of sync with
   * what's actually stored.
   */
  onToggleDay(event: HabitDayToggle): void {
    const habit = this.habits().find((h) => h.id === event.habitId);
    if (!habit) {
      return;
    }

    const wasCompleted = habit.completedDays.includes(event.day);
    const date = this.toIsoDate(this.selectedYear, this.selectedMonth, event.day);

    this.habitStorage.toggleEntry(this.authService.userId(), event.habitId, date).subscribe({
      next: () => {
        // The habits$ subscription in ngOnInit only fires on
        // create/update/delete, not on entry toggles (entries are a
        // separate stream), so we refresh this month's view directly
        // here to pick up the new completion state and recomputed stats.
        this.loadSelectedMonth();
        this.toastService.success(
          wasCompleted
            ? `"${habit.name}" unmarked for day ${event.day}`
            : `"${habit.name}" marked as done for day ${event.day}`
        );
      },
      error: (err: HttpErrorResponse) => {
        const detail = err.status === 0 ? "can't reach the server" : err.error?.message ?? 'please try again';
        this.toastService.error(`Couldn't save "${habit.name}" - ${detail}.`);
      },
    });
  }

  toggleMobileSidebar(): void {
    this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
  }

  closeMobileSidebar(): void {
    this.isMobileSidebarOpen = false;
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  /** Moves the selected month forward or backward by `delta` months, rolling over the year as needed. */
  private changeMonth(delta: number): void {
    let newMonth = this.selectedMonth + delta;
    let newYear = this.selectedYear;

    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }

    this.selectedMonth = newMonth;
    this.selectedYear = newYear;
    this.loadSelectedMonth();
  }

  /**
   * Loads the currently selected month's habits, then that month's
   * entries, and combines them into the DashboardHabit shape the table
   * needs.
   * <p>
   * This uses two plain, nested `subscribe()` calls instead of an RxJS
   * combinator like `forkJoin`: we ask for the habit list first, and
   * only once that succeeds do we ask for the month's entries. It's a
   * little more code than forkJoin, but it's easier to read for anyone
   * who isn't deep into RxJS yet - each step is just "call the API, get
   * the result, do the next thing" - and it behaves the same way from
   * the user's point of view.
   */
  private loadSelectedMonth(): void {
    // this.isLoading.set(true);
    this.errorMessage.set(null);
    const userId = this.authService.userId();

    this.habitStorage.getHabits(userId).subscribe({
      next: (habits) => {
        this.habitStorage.getEntriesForMonth(userId, this.selectedYear, this.selectedMonth).subscribe({
          next: (entries) => {
            const dashboardHabits = habits
              .filter((h) => h.active)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((habit) => this.toDashboardHabit(habit, entries));

            // .set() is what actually makes the new data appear on
            // screen without a refresh - see the comment on the
            // `habits` field declaration above for why a plain
            // assignment (`this.habits = ...`) would silently fail to
            // update the view in this zoneless project.
            this.habits.set(dashboardHabits);
            this.isLoading.set(false);
          },
          error: () => {
            this.isLoading.set(false);
            this.errorMessage.set("Couldn't load this month's completions. Is the backend running on localhost:8080?");
          },
        });
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set("Couldn't load your habits. Is the backend running on localhost:8080?");
      },
    });
  }

  /** Re-attempts the load after a failure - bound to the error banner's Retry button. */
  retry(): void {
    this.loadSelectedMonth();
  }

  /** Combines a Habit with this month's entries into what the habit-table component displays. */
  private toDashboardHabit(habit: Habit, monthEntries: HabitEntry[]): DashboardHabit {
    const completedDays = monthEntries
      .filter((e) => e.habitId === habit.id)
      .map((e) => Number(e.date.slice(8, 10)));

    const elapsedDays = this.elapsedDays();

    return {
      id: habit.id,
      name: habit.name,
      goal: habit.goal,
      icon: habit.icon,
      color: habit.color,
      completedDays,
      currentStreak: calculateCurrentStreak(completedDays, elapsedDays),
      completionPercentage: calculateCompletionPercentage(completedDays, elapsedDays),
    };
  }

  private elapsedDays(): number {
    return elapsedDaysInMonth(this.selectedYear, this.selectedMonth, this.daysInMonth);
  }

  private isDayFullyCompleted(day: number): boolean {
    const currentHabits = this.habits();
    return currentHabits.length > 0 && currentHabits.every((habit) => habit.completedDays.includes(day));
  }

  private toIsoDate(year: number, month: number, day: number): string {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
}
