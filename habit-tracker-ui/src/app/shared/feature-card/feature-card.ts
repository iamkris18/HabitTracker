import { Component, Input } from '@angular/core';

/**
 * Small, reusable presentational card: an icon badge, a title, and a
 * short description. Deliberately "dumb" - it has no logic of its own,
 * only @Input()s - so it can be reused anywhere an icon/title/text card
 * is needed (the Welcome page's Features section today; potentially
 * Settings or empty-states later) without duplicating markup.
 */
@Component({
  selector: 'app-feature-card',
  imports: [],
  templateUrl: './feature-card.html',
  styleUrl: './feature-card.css',
})
export class FeatureCard {
  /** Bootstrap Icons class name, e.g. 'bi-check2-circle'. */
  @Input({ required: true }) icon = '';

  /** Card heading. */
  @Input({ required: true }) title = '';

  /** One or two sentence description shown under the heading. */
  @Input({ required: true }) description = '';

  /**
   * Bootstrap color utility suffix used to tint the icon badge, e.g.
   * 'primary', 'success', 'warning'. Defaults to the brand purple.
   */
  @Input() accent = 'primary';
}
