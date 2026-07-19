import { Injectable, signal } from '@angular/core';
import { Toast, ToastVariant } from './toast.model';
import { generateId } from '../utils/id-generator';

/**
 * App-wide toast notifications. A single instance (providedIn: 'root')
 * holds the current list of visible toasts as a signal; any component
 * can inject this service to push a message, and <app-toast-container>
 * (mounted once in app.html) is the only place that actually renders
 * them. This avoids every page reinventing its own toast state, which
 * is what the Dashboard was doing before this module existed.
 */
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly toastsSignal = signal<Toast[]>([]);
  readonly toasts = this.toastsSignal.asReadonly();

  private static readonly AUTO_DISMISS_MS = 3000;

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  dismiss(id: string): void {
    this.toastsSignal.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  private show(message: string, variant: ToastVariant): void {
    const toast: Toast = { id: generateId(), message, variant };
    this.toastsSignal.update((toasts) => [...toasts, toast]);
    setTimeout(() => this.dismiss(toast.id), ToastService.AUTO_DISMISS_MS);
  }
}
