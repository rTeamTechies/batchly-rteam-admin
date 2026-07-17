import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';
import { AdminApiService } from '../services/admin-api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, MatIconModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  email = 'admin@rteam.batchly';
  password = '';

  constructor(
    private readonly api: AdminApiService,
    private readonly router: Router,
    private readonly toastr: ToastrService,
  ) {}

  login(): void {
    if (!this.email.trim() || !this.password) {
      this.toastr.warning('Enter email and password.');
      return;
    }
    this.api.login({ email: this.email.trim(), password: this.password, appContext: 'BATCHLY_ADMIN' }).subscribe({
      next: (response: any) => {
        localStorage.setItem('admin_access_token', response.accessToken);
        localStorage.setItem('admin_refresh_token', response.refreshToken);
        localStorage.setItem('admin_user_email', response.user.email);
        localStorage.setItem('admin_user_name', response.user.name);
        void this.router.navigate(['/dashboard']);
      },
      error: (err) => this.toastr.error(err?.error?.error || 'Login failed'),
    });
  }
}
