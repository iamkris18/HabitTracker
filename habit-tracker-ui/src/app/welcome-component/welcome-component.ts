import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FeatureCard } from '../shared/feature-card/feature-card';

/** One entry in the "Features" grid, rendered via *ngFor. */
interface Feature {
  icon: string;
  title: string;
  description: string;
  accent: string;
}

/** One step in the "Why Habitly" vertical timeline, rendered via *ngFor. */
interface TimelineStep {
  icon: string;
  title: string;
  description: string;
}

/**
 * Public marketing landing page - the first thing an unauthenticated
 * visitor sees. Purely presentational: it has no API calls and no
 * mutable state, only static data arrays that drive the *ngFor loops in
 * the template. Login/Get Started buttons are plain routerLink
 * navigations to /login, handled declaratively in the HTML rather than
 * through a click handler here, since there's no logic involved.
 */
@Component({
  selector: 'app-welcome-component',
  imports: [NgFor, NgIf, RouterLink, FeatureCard],
  templateUrl: './welcome-component.html',
  styleUrl: './welcome-component.css',
})
export class WelcomeComponent {
  /** Feature highlight cards shown in the "Features" section. */
  readonly features: Feature[] = [
    {
      icon: 'bi-check2-circle',
      title: 'Track Habits',
      description: 'Log any daily habit in seconds and watch your progress build up day by day.',
      accent: 'primary',
    },
    {
      icon: 'bi-fire',
      title: 'Daily Streaks',
      description: 'Stay motivated with visual streak counters that make consistency feel rewarding.',
      accent: 'warning',
    },
    {
      icon: 'bi-bar-chart-line',
      title: 'Statistics',
      description: 'See completion rates and trends at a glance, so you always know where you stand.',
      accent: 'success',
    },
    {
      icon: 'bi-calendar3',
      title: 'Monthly Calendar',
      description: 'Browse any month to review your history or plan ahead for the next one.',
      accent: 'info',
    },
    {
      icon: 'bi-graph-up-arrow',
      title: 'Progress Charts',
      description: 'Turn your habit data into clear charts that show real, visible improvement.',
      accent: 'danger',
    },
  ];

  /** Steps in the "Why Habitly" section, shown as a vertical timeline. */
  readonly timelineSteps: TimelineStep[] = [
    {
      icon: 'bi-plus-circle',
      title: 'Create habits',
      description: 'Add the habits you want to build, from daily workouts to reading more.',
    },
    {
      icon: 'bi-check2-square',
      title: 'Complete daily',
      description: 'Check them off as you go - a simple tap is all it takes to log your progress.',
    },
    {
      icon: 'bi-fire',
      title: 'Build streak',
      description: 'Consecutive days add up into streaks that keep you coming back.',
    },
    {
      icon: 'bi-stars',
      title: 'Improve yourself',
      description: 'Small, consistent wins compound into real, lasting change over time.',
    },
  ];
}
