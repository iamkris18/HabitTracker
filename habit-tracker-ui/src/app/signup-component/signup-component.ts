import { Component, inject, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../security/auth.service';
import { AuthApiService } from '../security/auth-api.service';
import { ToastService } from '../shared/toast/toast.service';

/**
 * Signup page: a centered Bootstrap card with email/password/confirm
 * fields. On success, logs the new account straight in and goes to the
 * Dashboard - there's no separate "please log in now" step, since the
 * backend already returns everything AuthService.login() needs.
 */
@Component({
  selector: 'app-signup-component',
  imports: [FormsModule, NgIf, RouterLink],
  templateUrl: './signup-component.html',
  styleUrl: './signup-component.css',
})
export class SignupComponent {
  private readonly authService = inject(AuthService);
  private readonly authApi = inject(AuthApiService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  confirmPassword = '';
  showPassword = false;

  /** True while the signup request is in flight. A signal for the same reason as LoginComponent's isLoading - see that file's comment. */
  isLoading = signal(false);

  /** Set when signup fails (e.g. duplicate email, validation error). Null means no error. */
  errorMessage = signal<string | null>(null);

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(form: NgForm): void {
    this.errorMessage.set(null);

    if (form.invalid) {
      Object.values(form.controls).forEach((control) => control.markAsTouched());
      return;
    }

    // Client-side check that both password fields match. This is purely
    // a UX convenience (catching typos before hitting the network) - the
    // backend never sees `confirmPassword` at all, only `password`.
    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    this.isLoading.set(true);

    this.authApi.signup({ email: this.email.trim(), password: this.password }).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.toastService.success('Account created! Welcome to Habitly.');

        // Sign the new account straight in - same call LoginComponent
        // uses, so the session is remembered across a refresh the exact
        // same way either path was reached.
        this.authService.login(response.email);
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading.set(false);
        this.errorMessage.set(this.describeError(err));
      },
    });
  }

  /** Turns a backend error into a short, user-facing message. */
  private describeError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return "Can't reach the server. Is the backend running on localhost:8080?";
    }
    // The backend's GlobalExceptionHandler always includes a `message`
    // field (e.g. "An account with this email already exists.") - show
    // that directly rather than a generic fallback.
    return err.error?.message ?? 'Something went wrong. Please try again.';
  }
}
