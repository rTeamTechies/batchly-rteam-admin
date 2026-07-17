import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {
  adminEmail = localStorage.getItem('admin_user_email') || '';
  adminName = localStorage.getItem('admin_user_name') || 'Admin';

  constructor(private readonly router: Router) {}

  logout(): void {
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_refresh_token');
    localStorage.removeItem('admin_user_email');
    localStorage.removeItem('admin_user_name');
    void this.router.navigate(['/login']);
  }
}
