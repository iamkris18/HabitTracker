import { Component, inject, signal } from '@angular/core';
import { NgFor, NgIf, JsonPipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthService } from '../security/auth.service';
import { HabitStorageService } from '../services/habit-storage.service';
import { ToastService } from '../shared/toast/toast.service';
import { Sidebar } from '../dashboard/components/sidebar/sidebar';
import { Topbar } from '../dashboard/components/topbar/topbar';
import {
  Habit,
  HabitCreateRequest,
  HabitFrequency,
  HabitTargetType,
  HABIT_CATEGORIES,
  HABIT_COLOR_SWATCHES,
  HABIT_ICON_CHOICES,
} from '../models/habit.model';
import { HabitEntry } from '../models/habit-entry.model';
import {
  calculateCompletionPercentage,
  calculateCurrentStreak,
  elapsedDaysInMonth,
} from '../shared/utils/habit-stats.util';

/** A Habit plus this-month mini stats, used only for the card display on this page. */
interface HabitCardViewModel extends Habit {
  currentStreak: number;
  completionPercentage: number;
}

/**
 * The Habit Management page: create, edit, delete, search, and
 * activate/deactivate habits. This is the ONLY place habits are
 * created - once saved here, they immediately show up on the Dashboard
 * too, because both pages read from the same singleton
 * {@link HabitStorageService} (see habits$ below).
 */
@Component({
  selector: 'app-habits',
  imports: [NgFor, NgIf, FormsModule, ReactiveFormsModule, RouterLink, Sidebar, Topbar,JsonPipe],
  templateUrl: './habits.html',
  styleUrl: './habits.css',
})
export class Habits {
  private readonly authService = inject(AuthService);
  private readonly habitStorage = inject(HabitStorageService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  /** Mobile sidebar drawer state, mirroring how Dashboard drives the same Sidebar component. */
  isMobileSidebarOpen = false;

  /** Curated option lists, exposed for the template's *ngFor loops. */
  readonly categories = HABIT_CATEGORIES;
  readonly colorSwatches = HABIT_COLOR_SWATCHES;
  readonly iconChoices = HABIT_ICON_CHOICES;

  readonly habits = signal<Habit[]>([]);
  private readonly monthEntries = signal<HabitEntry[]>([]);

  searchTerm = '';

  /** Null while the form panel is closed; the habit's id while editing an existing one; 'new' while creating. */
  editingId = signal<string | null>(null);
  isFormOpen = signal(false);
  isSaving = signal(false);

  /** Id of the habit currently showing its inline "are you sure?" delete confirmation, or null if none. */
  confirmDeleteId = signal<string | null>(null);

  /** Strongly-typed reactive form for the create/edit panel. */
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
    goal: ['', [Validators.required, Validators.maxLength(30)]],
    color: [HABIT_COLOR_SWATCHES[0], Validators.required],
    icon: [HABIT_ICON_CHOICES[0], Validators.required],
    category: [HABIT_CATEGORIES[0], Validators.required],
    frequency: ['daily' as HabitFrequency, Validators.required],
    targetType: ['checkbox' as HabitTargetType, Validators.required],
    description: ['', Validators.maxLength(200)],
  });

  constructor() {
    // Live subscription: any create/update/delete anywhere in the app
    // (this page's own actions today, potentially other pages later)
    // updates this list automatically, with no manual refresh needed.
    this.habitStorage.habits$
      .pipe(
        map((all) => all.filter((h) => h.userId === this.authService.userId())),
        takeUntilDestroyed()
      )
      .subscribe((habits) => this.habits.set(habits));

    this.loadCurrentMonthEntries();
  }

  /** Habits matching the current search term, sorted by their manual display order. */
  get filteredHabits(): HabitCardViewModel[] {
    const term = this.searchTerm.trim().toLowerCase();
    const list = this.habits()
      .filter((h) => !term || h.name.toLowerCase().includes(term) || h.category.toLowerCase().includes(term))
      .sort((a, b) => a.displayOrder - b.displayOrder);

    return list.map((habit) => this.toCardViewModel(habit));
  }

  get hasAnyHabits(): boolean {
    return this.habits().length > 0;
  }

  /** Display name for the topbar's welcome message - same convention as Dashboard. */
  get authUsername(): string {
    return this.authService.username() || 'there';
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

  /** Opens the panel in "create" mode with a freshly-reset form. */
  openCreateForm(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      goal: '',
      color: HABIT_COLOR_SWATCHES[0],
      icon: HABIT_ICON_CHOICES[0],
      category: HABIT_CATEGORIES[0],
      frequency: 'daily',
      targetType: 'checkbox',
      description: '',
    });
    this.isFormOpen.set(true);
  }

  /** Opens the panel in "edit" mode, pre-filled with the given habit's current values. */
  openEditForm(habit: Habit): void {
    this.editingId.set(habit.id);
    this.form.reset({
      name: habit.name,
      goal: habit.goal,
      color: habit.color,
      icon: habit.icon,
      category: habit.category,
      frequency: habit.frequency,
      targetType: habit.targetType,
      description: habit.description,
    });
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
    this.editingId.set(null);
  }

  selectColor(color: string): void {
    this.form.controls.color.setValue(color);
  }

  selectIcon(icon: string): void {
    this.form.controls.icon.setValue(icon);
  }

  /** Handles the create/edit form submission. */
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const request: HabitCreateRequest = this.form.getRawValue();
    const userId = this.authService.userId();
    const editingId = this.editingId();

    const save$ = editingId
      ? this.habitStorage.updateHabit(userId, editingId, request)
      : this.habitStorage.createHabit(userId, request);

    save$.subscribe({
      next: (habit) => {
        this.isSaving.set(false);
        this.toastService.success(editingId ? `"${habit.name}" updated.` : `"${habit.name}" created.`);
        this.closeForm();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.error(this.describeError(err, "Couldn't save the habit. Please try again."));
      },
    });
  }

  /** Shows the inline "are you sure?" confirmation for one habit's delete button. */
  requestDelete(habitId: string): void {
    this.confirmDeleteId.set(habitId);
  }

  cancelDelete(): void {
    this.confirmDeleteId.set(null);
  }

  confirmDelete(habit: Habit): void {
    this.habitStorage.deleteHabit(this.authService.userId(), habit.id).subscribe({
      next: () => {
        this.confirmDeleteId.set(null);
        this.toastService.success(`"${habit.name}" deleted.`);
      },
      error: (err) => {
        this.toastService.error(this.describeError(err, "Couldn't delete the habit. Please try again."));
      },
    });
  }

  /** Quick toggle switch on each card - flips active/inactive without opening the full form. */
  toggleActive(habit: Habit): void {
    this.habitStorage.updateHabit(this.authService.userId(), habit.id, { active: !habit.active }).subscribe({
      next: (updated) => {
        this.toastService.info(`"${updated.name}" is now ${updated.active ? 'active' : 'inactive'}.`);
      },
      error: (err) => {
        this.toastService.error(this.describeError(err, "Couldn't update the habit. Please try again."));
      },
    });
  }

  private loadCurrentMonthEntries(): void {

    this.habitStorage.getHabits(this.authService.userId()).subscribe({
      next:(data)=> 
      {
        this.habits.set(data);
      }
    })
    const today = new Date();
    this.habitStorage
      .getEntriesForMonth(this.authService.userId(), today.getFullYear(), today.getMonth() + 1)
      .subscribe({
        next: (entries) =>
          {
            this.monthEntries.set(entries)
          },
        
        // Non-fatal: the page still works without this-month mini-stats,
        // they'll just show as 0% / no streak until the next successful load.
        error: (err) => console.error("Couldn't load this month's completions", err),
      });
  }

  /**
   * Turns a backend error into a short, user-facing message. The
   * GlobalExceptionHandler on the backend always returns a JSON body
   * with a `message` field (e.g. "A habit named 'Reading' already
   * exists.") - surfacing that directly is far more useful than a
   * generic "something went wrong", especially for validation and
   * duplicate-name conflicts.
   */
  private describeError(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return "Can't reach the server. Is the backend running on localhost:8080?";
      }
      return err.error?.message ?? fallback;
    }
    return fallback;
  }

  /** Combines a Habit with this-month completion stats, computed via the shared habit-stats utility. */
  private toCardViewModel(habit: Habit): HabitCardViewModel {
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const elapsedDays = elapsedDaysInMonth(today.getFullYear(), today.getMonth() + 1, daysInMonth, today);

    const completedDays = this.monthEntries()
      .filter((e) => e.habitId === habit.id)
      .map((e) => Number(e.date.slice(8, 10)));

    return {
      ...habit,
      currentStreak: calculateCurrentStreak(completedDays, elapsedDays),
      completionPercentage: calculateCompletionPercentage(completedDays, elapsedDays),
    };
  }
}
