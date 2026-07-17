import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminApiService } from '../services/admin-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  dashboard: Record<string, unknown> = {};

  constructor(private readonly api: AdminApiService) {}

  ngOnInit(): void {
    this.api.getDashboard().subscribe((res: any) => {
      this.dashboard = res?.data ?? {};
    });
  }

  asList(key: string): Array<Record<string, unknown>> {
    const value = this.dashboard[key];
    return Array.isArray(value) ? value : [];
  }

  num(key: string): number {
    return Number(this.dashboard[key] ?? 0);
  }
}
