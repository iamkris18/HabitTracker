import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';

/**
 * Reusable "metric" card used across the dashboard's stats row (Total
 * Habits, Completion Rate, Current Streak, Best Streak). Like
 * FeatureCard, this is intentionally free of any calculation logic -
 * the dashboard page computes the numbers, this component only displays
 * whatever it's given.
 */
@Component({
  selector: 'app-stat-card',
  imports: [NgIf],
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.css',
})
export class StatCard {
  /** Bootstrap Icons class name, e.g. 'bi-fire'. */
  @Input({ required: true }) icon = '';

  /** Small label above the value, e.g. "Current Streak". */
  @Input({ required: true }) label = '';

  /** The headline number/value, e.g. "78%" or "12". */
  @Input({ required: true }) value = '';

  /** Short caption under the value, e.g. "Active habits". */
  @Input() subLabel = '';

  /** Bootstrap color utility suffix for the icon badge, e.g. 'primary'. */
  @Input() accent = 'primary';

  /** Optional trend text, e.g. "+12%". Omit to hide the trend badge entirely. */
  @Input() trend = '';

  /** Whether the trend represents an improvement (green) or a decline (red). */
  @Input() trendPositive = true;
}
