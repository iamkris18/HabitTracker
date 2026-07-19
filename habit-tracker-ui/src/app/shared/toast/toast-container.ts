import { Component, inject } from '@angular/core';
import { NgFor } from '@angular/common';
import { ToastService } from './toast.service';

/**
 * Renders every active toast in a fixed bottom-right stack. Mounted once
 * in app.html so it's available on every page without each page needing
 * its own toast markup.
 */
@Component({
  selector: 'app-toast-container',
  imports: [NgFor],
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.css',
})
export class ToastContainer {
  private readonly toastService = inject(ToastService);
  readonly toasts = this.toastService.toasts;

  dismiss(id: string): void {
    this.toastService.dismiss(id);
  }

  /** Bootstrap icon + text color pairing per toast variant. */
  iconFor(variant: string): string {
    switch (variant) {
      case 'success':
        return 'bi-check-circle-fill text-success';
      case 'error':
        return 'bi-x-circle-fill text-danger';
      default:
        return 'bi-info-circle-fill text-primary';
    }
  }
}
