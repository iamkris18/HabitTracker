import { Component, inject, OnInit, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../security/auth.service';

/**
 * Login page: a centered Bootstrap card with email/password fields.
 * <p>
 * There's no real backend login endpoint yet, so authentication here is
 * mocked (a hardcoded email/password pair) behind a simulated network
 * delay, purely so the loading-spinner / error-message UX can be built
 * and tested now. Swapping {@link mockAuthenticate} for a real HTTP call
 * to the backend is the only change Phase 4 (Spring Security) will need
 * to make here.
 */
@Component({
  selector: 'app-login-component',
  imports: [FormsModule, NgIf, RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  /** Local storage key used to remember the last email when "Remember me" is checked. */
  private static readonly REMEMBERED_EMAIL_KEY = 'habitly.rememberedEmail';
 private static readonly REMEMBERED_PASSWORD_KEY = 'habitly.rememberedPassword';
  email = '';
  password = '';
  rememberMe = false;
  showPassword = false;

  /**
   * True while the (simulated) login request is in flight.
   * <p>
   * This is a signal, not a plain boolean, because it's flipped inside a
   * setTimeout callback (see onSubmit/mockAuthenticate below). This
   * project runs zoneless (no zone.js - see app.config.ts), so a plain
   * field mutated inside a raw timer callback would never trigger a
   * re-render; a signal write notifies Angular directly.
   */
  isLoading = signal(false);

  /** Set when login fails, to show the error alert. Null means no error.
   *  Also timer-driven, so also a signal - see isLoading's comment. */
  errorMessage = signal<string | null>(null);

  /** Shown briefly after clicking "Forgot password?". Also timer-driven, so also a signal. */
  showForgotPasswordNotice = signal(false);

  ngOnInit(): void {
    // If the user previously checked "Remember me", prefill their email
    // so they don't have to retype it every visit.
    const rememberedEmail = localStorage.getItem(LoginComponent.REMEMBERED_EMAIL_KEY);
    const rememberedPassword = localStorage.getItem(LoginComponent.REMEMBERED_PASSWORD_KEY);

    if (rememberedEmail && rememberedPassword) {
      this.email = rememberedEmail;
      this.password = rememberedPassword;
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
   * bindings) - we only proceed with the "network call" once the form
   * itself reports as valid.
   */
  onSubmit(form: NgForm): void {
    console.log(this.errorMessage())
    this.errorMessage.set(null);

    if (form.invalid) {
      // Mark every field as touched so Bootstrap's invalid-feedback
      // messages show up even if the user never focused a field before
      // hitting submit.
      Object.values(form.controls).forEach((control) => control.markAsTouched());
      return;
    }

    this.isLoading.set(true);

    // Simulates a network round-trip so the loading spinner has
    // something real to show. Replace with an actual HttpClient call
    // once a login endpoint exists on the backend.
    setTimeout(() => this.mockAuthenticate(), 700);
  }

  /** Placeholder for a real forgot-password flow, which doesn't exist yet. */
  onForgotPassword(): void {
    this.showForgotPasswordNotice.set(true);
    setTimeout(() => this.showForgotPasswordNotice.set(false), 4000);
  }

  /**
   * Stands in for a real backend authentication call. Accepts exactly
   * one hardcoded demo account so the rest of the app (dashboard, etc.)
   * can be built and tested end-to-end before real login exists.
   */
  private mockAuthenticate(): void {
    const demoEmail = 'krishna@habitly.app';
    const demoPassword = 'Test@123';

    const success = this.email.trim().toLowerCase() === demoEmail && this.password === demoPassword;

    this.isLoading.set(false);

    if (!success) {
      this.errorMessage.set('Incorrect email or password. Please try again.');
      return;
    }

    if (this.rememberMe) {
      localStorage.setItem(LoginComponent.REMEMBERED_EMAIL_KEY, this.email);
      localStorage.setItem(LoginComponent.REMEMBERED_PASSWORD_KEY,this.password)
    } else {
      localStorage.removeItem(LoginComponent.REMEMBERED_EMAIL_KEY);
    }

    this.authService.login(this.email);
    this.router.navigate(['/dashboard']);
  }
}
