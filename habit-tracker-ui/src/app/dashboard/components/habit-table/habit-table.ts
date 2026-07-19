import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';

/** One habit row shown in the table. */
export interface DashboardHabit {
  id: string;
  name: string;
  goal: string;
  icon: string;
  color: string;
  /** Day-of-month numbers (1-31) this habit was completed on, for the currently displayed month. */
  completedDays: number[];
  /** Consecutive completed days counting back from today (or month-end for past months). */
  currentStreak: number;
  /** Percentage of elapsed days in the viewed month that were completed, 0-100. */
  completionPercentage: number;
}

/** One day column header: the day number plus a single-letter weekday label. */
export interface DayColumn {
  day: number;
  weekdayLabel: string;
  isWeekend: boolean;
  isToday: boolean;
}

/** What gets emitted when a checkbox cell is clicked. */
export interface HabitDayToggle {
  habitId: string;
  day: number;
}

/**
 * The core habit-tracking grid: one row per habit, one column per day of
 * the selected month, each cell a toggleable completion marker.
 * <p>
 * This component holds no state of its own beyond which day is
 * completed for which habit - that data, and the logic for changing it,
 * belongs to the parent Dashboard. This component only renders what
 * it's given and emits toggle events, which keeps it easy to reuse or
 * test in isolation.
 */
@Component({
  selector: 'app-habit-table',
  imports: [NgFor, NgIf, RouterLink],
  templateUrl: './habit-table.html',
  styleUrl: './habit-table.css',
})
export class HabitTable {
  @Input({ required: true }) habits: DashboardHabit[] = [];
  @Input({ required: true }) dayColumns: DayColumn[] = [];

  @Output() toggleDay = new EventEmitter<HabitDayToggle>();

  /** Whether a given habit was completed on a given day - used to style the toggle cell. */
  isCompleted(habit: DashboardHabit, day: number): boolean {
    return habit.completedDays.includes(day);
  }

  onCellClick(habit: DashboardHabit, day: number): void {
    this.toggleDay.emit({ habitId: habit.id, day });
  }
}
