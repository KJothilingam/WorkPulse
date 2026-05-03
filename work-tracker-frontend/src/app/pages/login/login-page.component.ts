import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="login-shell">
      <div class="login-bg" aria-hidden="true"></div>
      <div class="login-orbit login-orbit--a" aria-hidden="true"></div>
      <div class="login-orbit login-orbit--b" aria-hidden="true"></div>

      <div class="login-card-wrap">
        <div class="login-card">
          <div class="login-brand">
            <div class="login-logo-ring">
              <mat-icon class="login-logo-icon">task_alt</mat-icon>
            </div>
            <h1 class="login-title">Work Tracker</h1>
            <p class="login-sub">Sign in to continue</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="login-form">
            <div class="login-field-row">
              <div class="login-field-label-col">
                <mat-icon class="login-field-label-icon" aria-hidden="true">person</mat-icon>
                <span id="login-lbl-username" class="login-field-label">
                  Username<span aria-hidden="true" class="login-req-star">*</span>
                </span>
              </div>
              <div class="login-field-input-col">
                <mat-form-field
                  appearance="outline"
                  class="login-field-inner w-full"
                  subscriptSizing="fixed"
                  hideRequiredMarker
                >
                  <input
                    matInput
                    formControlName="username"
                    autocomplete="username"
                    autocapitalize="off"
                    aria-labelledby="login-lbl-username"
                  />
                </mat-form-field>
              </div>
            </div>

            <div class="login-field-row">
              <div class="login-field-label-col">
                <mat-icon class="login-field-label-icon" aria-hidden="true">lock</mat-icon>
                <span id="login-lbl-password" class="login-field-label">
                  Password<span aria-hidden="true" class="login-req-star">*</span>
                </span>
              </div>
              <div class="login-field-input-col">
                <mat-form-field
                  appearance="outline"
                  class="login-field-inner w-full"
                  subscriptSizing="fixed"
                  hideRequiredMarker
                >
                  <input
                    matInput
                    [type]="hidePassword() ? 'password' : 'text'"
                    formControlName="password"
                    autocomplete="current-password"
                    aria-labelledby="login-lbl-password"
                  />
                  <button
                    mat-icon-button
                    matSuffix
                    type="button"
                    (click)="hidePassword.set(!hidePassword())"
                    [attr.aria-label]="hidePassword() ? 'Show password' : 'Hide password'"
                    class="!mr-1"
                  >
                    <mat-icon>{{ hidePassword() ? 'visibility' : 'visibility_off' }}</mat-icon>
                  </button>
                </mat-form-field>
              </div>
            </div>

            @if (error()) {
              <p class="login-error" role="alert">{{ error() }}</p>
            }

            <button
              mat-flat-button
              color="primary"
              type="submit"
              class="login-submit !h-12 !rounded-xl !text-base !font-semibold !shadow-lg"
              [disabled]="loading() || form.invalid"
            >
              @if (loading()) {
                <mat-spinner diameter="22" class="inline-block align-middle mr-2" />
              }
              Sign in
            </button>
          </form>

          <p class="login-foot">
            <span class="text-slate-500 dark:text-slate-400">Local session — secure this device.</span>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
    }

    .login-shell {
      position: relative;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      overflow: hidden;
    }

    .login-bg {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        135deg,
        #0f172a 0%,
        #1e1b4b 35%,
        #312e81 55%,
        #1e3a8a 75%,
        #0f172a 100%
      );
      background-size: 200% 200%;
      animation: login-gradient-shift 14s ease-in-out infinite;
    }

    @keyframes login-gradient-shift {
      0%,
      100% {
        background-position: 0% 50%;
      }
      50% {
        background-position: 100% 50%;
      }
    }

    .login-orbit {
      position: absolute;
      border-radius: 50%;
      filter: blur(60px);
      opacity: 0.45;
      pointer-events: none;
      animation: login-float 18s ease-in-out infinite;
    }

    .login-orbit--a {
      width: min(42vw, 22rem);
      height: min(42vw, 22rem);
      top: 10%;
      left: -5%;
      background: #6366f1;
    }

    .login-orbit--b {
      width: min(50vw, 26rem);
      height: min(50vw, 26rem);
      bottom: -10%;
      right: -8%;
      background: #38bdf8;
      animation-delay: -7s;
    }

    @keyframes login-float {
      0%,
      100% {
        transform: translate(0, 0) scale(1);
      }
      50% {
        transform: translate(24px, -18px) scale(1.06);
      }
    }

    .login-card-wrap {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 26rem;
      animation: login-card-in 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes login-card-in {
      from {
        opacity: 0;
        transform: translateY(28px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .login-card {
      border-radius: 1.25rem;
      padding: 2rem 1.75rem 1.75rem;
      background: rgba(255, 255, 255, 0.92);
      box-shadow:
        0 25px 50px -12px rgb(0 0 0 / 0.45),
        0 0 0 1px rgb(255 255 255 / 0.12) inset;
      backdrop-filter: blur(12px);
    }

    :host-context(.dark) .login-card {
      background: rgba(15, 23, 42, 0.88);
      box-shadow:
        0 25px 50px -12px rgb(0 0 0 / 0.55),
        0 0 0 1px rgb(148 163 184 / 0.12) inset;
    }

    .login-brand {
      text-align: center;
      margin-bottom: 1.75rem;
    }

    .login-logo-ring {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 3.5rem;
      height: 3.5rem;
      border-radius: 9999px;
      background: linear-gradient(135deg, #4f46e5, #2563eb);
      box-shadow: 0 12px 24px -8px rgb(79 70 229 / 0.65);
      margin-bottom: 1rem;
      animation: login-pulse 2.8s ease-in-out infinite;
    }

    @keyframes login-pulse {
      0%,
      100% {
        box-shadow: 0 12px 24px -8px rgb(79 70 229 / 0.55);
      }
      50% {
        box-shadow: 0 16px 32px -6px rgb(56 189 248 / 0.45);
      }
    }

    .login-logo-icon {
      color: #fff !important;
      font-size: 1.75rem !important;
      width: 1.75rem !important;
      height: 1.75rem !important;
    }

    .login-title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #0f172a;
    }

    :host-context(.dark) .login-title {
      color: #f8fafc;
    }

    .login-sub {
      margin: 0.35rem 0 0;
      font-size: 0.9rem;
      color: #64748b;
    }

    :host-context(.dark) .login-sub {
      color: #94a3b8;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    /* Match Tasks / Add work entry: split label | input rows */
    .login-field-row {
      display: grid;
      grid-template-columns: minmax(5.5rem, 7rem) minmax(0, 1fr);
      align-items: stretch;
      border: 1px solid rgb(226 232 240);
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
    }

    :host-context(.dark) .login-field-row {
      border-color: rgb(51 65 85);
      background: rgb(15 23 42);
    }

    .login-field-row + .login-field-row {
      margin-top: 0.75rem;
    }

    .login-field-label-col {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.35rem;
      padding: 0.55rem 0.65rem 0.55rem 0.75rem;
      background: rgb(248 250 252);
      border-right: 1px solid rgb(226 232 240);
    }

    :host-context(.dark) .login-field-label-col {
      background: rgb(30 41 59);
      border-right-color: rgb(51 65 85);
    }

    .login-field-label-icon {
      flex-shrink: 0;
      font-size: 1.125rem !important;
      width: 1.125rem !important;
      height: 1.125rem !important;
      color: rgb(100 116 139);
    }

    :host-context(.dark) .login-field-label-icon {
      color: rgb(148 163 184);
    }

    .login-field-label {
      font-size: 0.8125rem;
      font-weight: 600;
      line-height: 1.3;
      color: rgb(51 65 85);
      text-align: right;
    }

    .login-req-star {
      margin-left: 0.15em;
      color: rgb(220 38 38);
    }

    :host-context(.dark) .login-field-label {
      color: rgb(203 213 225);
    }

    :host-context(.dark) .login-req-star {
      color: rgb(248 113 113);
    }

    .login-field-input-col {
      min-width: 0;
      padding: 0.35rem 0.55rem 0.4rem 0.65rem;
      background: #fff;
    }

    :host-context(.dark) .login-field-input-col {
      background: rgb(15 23 42);
    }

    :host ::ng-deep .login-form .login-field-inner.mat-mdc-form-field {
      width: 100%;
      display: block;
      margin: 0;
    }

    :host ::ng-deep .login-form .login-field-inner .mat-mdc-form-field-infix {
      padding-top: 0.5rem;
      padding-bottom: 0.5rem;
      min-height: 2.4rem;
    }

    .login-error {
      margin: 0.75rem 0 0;
      font-size: 0.875rem;
      color: #b91c1c;
      text-align: center;
    }

    :host-context(.dark) .login-error {
      color: #fca5a5;
    }

    .login-form > .login-submit {
      margin-top: 1rem;
    }

    .login-foot {
      margin: 1.5rem 0 0;
      text-align: center;
      font-size: 0.75rem;
    }
  `,
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly hidePassword = signal(true);

  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, password } = this.form.getRawValue();
    this.error.set(null);
    this.loading.set(true);
    this.auth
      .login(username.trim(), password)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
          this.router.navigateByUrl(returnUrl, { replaceUrl: true });
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 401) {
            this.error.set('Invalid username or password.');
          } else if (err.status === 0) {
            this.error.set('Could not reach the server. Is the API running?');
          } else {
            this.error.set(`Sign-in failed (HTTP ${err.status}). If this persists, check the API log.`);
          }
        },
      });
  }
}
