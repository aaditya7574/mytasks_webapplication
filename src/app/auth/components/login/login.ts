import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { toast } from 'ngx-sonner';
import {
  LucideCheckCheck,
  LucideListChecks,
  LucideCalendarCheck,
  LucideTarget,
  LucideMail,
  LucideEye,
  LucideEyeOff,
} from '@lucide/angular';
import { AuthServiceTs } from '../../auth.service.ts';

@Component({
  imports: [
    ReactiveFormsModule,
    LucideCheckCheck,
    LucideListChecks,
    LucideCalendarCheck,
    LucideTarget,
    LucideMail,
    LucideEye,
    LucideEyeOff,
    RouterModule,
  ],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthServiceTs);
  private router = inject(Router);

  isSubmitting = signal(false);
  showPassword = signal(false);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    const payload = {
      email: this.loginForm.value.email?.trim(),
      password: this.loginForm.value.password,
    };

    this.authService.login(payload).subscribe({
      next: (res) => {
        if (res?.token) {
          localStorage.setItem('auth_token', res.token);
        }
        this.isSubmitting.set(false);
        toast.success('Logged in successfully!');
        this.router.navigate(['/tickets']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err?.error?.message || 'Login failed. Please check your credentials.';
        toast.error(msg);
      },
    });
  }
}
