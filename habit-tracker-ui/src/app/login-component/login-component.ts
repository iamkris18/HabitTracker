import { Component, inject, OnInit, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../security/auth.service';
import { AuthApiService } from '../security/auth-api.service';

/**
 * Login page: a centered Bootstrap card with email/password fields.
 * <p>
 * Authenticates against the real backend (POST /api/auth/login) - see
 * onSubmit below for how the request flows from this component, through
 * AuthApiService (the HTTP call), to AuthService (remembering the
 * logged-in state app-wide and across refreshes).
 */
@Component({
  selector: 'app-login-component',
  imports: [FormsModule, NgIf, RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly authApi = inject(AuthApiService);
  private readonly router = inject(Router);

  /** Local storage key used to remember the last email when "Remember me" is checked. */
  private static readonly REMEMBERED_EMAIL_KEY = 'habitly.rememberedEmail';

  email = '';
  password = '';
  rememberMe = false;
  showPassword = false;

  /**
   * True while the login request is in flight.
   * <p>
   * This is a signal, not a plain boolean, because it's flipped inside
   * an HttpClient .subscribe() callback (see onSubmit below). This
   * project runs zoneless (no zone.js - see app.config.ts), so a plain
   * field mutated inside an async callback would never trigger a
   * re-render; a signal write notifies Angular directly.
   */
  isLoading = signal(false);

  /** Set when login fails, to show the error alert. Null means no error. Also async-driven, so also a signal - see isLoading's comment. */
  errorMessage = signal<string | null>(null);

  /** Shown briefly after clicking "Forgot password?". Also timer-driven, so also a signal. */
  showForgotPasswordNotice = signal(false);

  ngOnInit(): void {
    // If the user previously checked "Remember me", prefill their email
    // so they don't have to retype it every visit.
    const rememberedEmail = localStorage.getItem(LoginComponent.REMEMBERED_EMAIL_KEY);
    if (rememberedEmail) {
      this.email = rememberedEmail;
      this.rememberMe = true;
    }
  }

  /** Toggles the password field between masked and plain text. */
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  /**
   * Handles form submission. Bootstrap validation styling is driven by
   * NgForm's own valid/invalid state (see the template's is-invalid
   * bindings) - we only proceed with the network call once the form
   * itself reports as valid.
   */
  onSubmit(form: NgForm): void {
    this.errorMessage.set(null);

    if (form.invalid) {
      // Mark every field as touched so Bootstrap's invalid-feedback
      // messages show up even if the user never focused a field before
      // hitting submit.
      Object.values(form.controls).forEach((control) => control.markAsTouched());
      return;
    }

    this.isLoading.set(true);

    // The real login call. authApi.login() just does the HTTP request;
    // this component decides what happens with the result.
    this.authApi.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: (response) => {
        this.isLoading.set(false);

        if (this.rememberMe) {
          localStorage.setItem(LoginComponent.REMEMBERED_EMAIL_KEY, this.email);
        } else {
          localStorage.removeItem(LoginComponent.REMEMBERED_EMAIL_KEY);
        }

        // AuthService.login() updates the app-wide "who's logged in"
        // state AND persists it to localStorage, so a page refresh on
        // the dashboard doesn't log the user back out.
        this.authService.login(response.email);
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading.set(false);
        this.errorMessage.set(this.describeError(err));
      },
    });
  }

  /** Placeholder for a real forgot-password flow, which doesn't exist yet. */
  onForgotPassword(): void {
    this.showForgotPasswordNotice.set(true);
    setTimeout(() => this.showForgotPasswordNotice.set(false), 4000);
  }

  /** Turns a backend error into a short, user-facing message. */
  private describeError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return "Can't reach the server. Is the backend running on localhost:8080?";
    }
    // The backend's GlobalExceptionHandler always includes a `message`
    // field (e.g. "Incorrect email or password.") - show that directly
    // rather than a generic fallback.
    return err.error?.message ?? 'Something went wrong. Please try again.';
  }
}
