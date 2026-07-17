import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AdminApiService } from '../services/admin-api.service';

@Component({
  selector: 'app-businesses',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './businesses.component.html',
  styleUrl: './businesses.component.scss',
})
export class BusinessesComponent implements OnInit {
  businesses: Array<Record<string, unknown>> = [];
  selected: Record<string, unknown> | null = null;
  detail: Record<string, unknown> | null = null;
  users: Array<Record<string, unknown>> = [];
  search = '';
  activeFilter = '';
  page = 0;
  totalPages = 1;

  constructor(
    private readonly api: AdminApiService,
    private readonly toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(page = 0): void {
    this.page = page;
    const active = this.activeFilter === '' ? undefined : this.activeFilter === 'true';
    this.api.getBusinesses(page, 10, active, this.search.trim() || undefined).subscribe((res: any) => {
      this.businesses = Array.isArray(res?.data) ? res.data : [];
      this.totalPages = Math.max(1, Number(res?.totalPages ?? 1));
    });
  }

  openDetail(business: Record<string, unknown>): void {
    this.selected = business;
    const id = business['businessId'];
    this.api.getBusinessDetail(id as number).subscribe((res: any) => {
      this.detail = res?.data ?? null;
      this.users = Array.isArray(this.detail?.['users']) ? (this.detail?.['users'] as Array<Record<string, unknown>>) : [];
    });
  }

  closeDetail(): void {
    this.selected = null;
    this.detail = null;
    this.users = [];
  }

  activate(): void {
    if (!this.selected) return;
    this.api.activateBusiness(this.selected['businessId'] as number).subscribe({
      next: () => {
        this.toastr.success('Business activated');
        this.load(this.page);
        this.openDetail(this.selected!);
      },
      error: (err) => this.toastr.error(err?.error?.message || 'Failed'),
    });
  }

  deactivate(): void {
    if (!this.selected) return;
    this.api.deactivateBusiness(this.selected['businessId'] as number).subscribe({
      next: () => {
        this.toastr.success('Business deactivated');
        this.load(this.page);
        this.openDetail(this.selected!);
      },
      error: (err) => this.toastr.error(err?.error?.message || 'Failed'),
    });
  }

  generateDue(): void {
    const sub = this.detail?.['subscription'] as Record<string, unknown> | undefined;
    if (!sub?.['subscriptionId']) return;
    this.api.generateMonthlyDue(sub['subscriptionId'] as number).subscribe({
      next: () => this.toastr.success('Monthly due generated'),
      error: (err) => this.toastr.error(err?.error?.message || 'Failed'),
    });
  }

  subscription(): Record<string, unknown> | null {
    return (this.detail?.['subscription'] as Record<string, unknown>) ?? null;
  }

  business(): Record<string, unknown> | null {
    return (this.detail?.['business'] as Record<string, unknown>) ?? null;
  }
}
