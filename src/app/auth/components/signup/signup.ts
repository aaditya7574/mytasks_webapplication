import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { toast } from 'ngx-sonner';
import {
  LucideCheckCheck,
  LucideListChecks,
  LucideCalendarCheck,
  LucideTarget,
  LucideUser,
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
    LucideUser,
    LucideMail,
    LucideEye,
    LucideEyeOff,
    RouterModule,
  ],
  selector: 'app-signup',
  styleUrl: './signup.scss',
  templateUrl: './signup.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Signup {
  private fb = inject(FormBuilder);
  private authService = inject(AuthServiceTs);
  private router = inject(Router);

  isSubmitting = signal(false);
  showPassword = signal(false);

  signupForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  onSignup(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    const payload = {
      name: this.signupForm.value.name?.trim(),
      email: this.signupForm.value.email?.trim(),
      password: this.signupForm.value.password,
    };

    this.authService.signup(payload).subscribe({
      next: (res) => {
        if (res?.token) {
          localStorage.setItem('auth_token', res.token);
        }
        this.isSubmitting.set(false);
        toast.success('Account created successfully!');
        this.router.navigate(['/tickets']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const errors = err?.error?.errors;
        if (errors && typeof errors === 'object') {
          const firstError = Object.values(errors)[0];
          toast.error(typeof firstError === 'string' ? firstError : 'Validation failed.');
        } else {
          toast.error(err?.error?.message || 'Signup failed. Please try again.');
        }
      },
    });
  }
}
