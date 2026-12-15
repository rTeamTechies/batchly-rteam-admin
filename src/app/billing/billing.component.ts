import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AdminApiService } from '../services/admin-api.service';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './billing.component.html',
  styleUrl: './billing.component.scss',
})
export class BillingComponent implements OnInit {
  payments: Array<Record<string, unknown>> = [];
  filters: Record<string, string> = { status: '', businessId: '' };
  markPaidOpen = false;
  selectedPayment: Record<string, unknown> | null = null;
  paymentForm = { paymentDate: this.today(), paymentMode: 'GPAY', transactionReference: '', remarks: '' };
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
    this.api.getPayments(page, 10, this.filters).subscribe((res: any) => {
      this.payments = Array.isArray(res?.data) ? res.data : [];
      this.totalPages = Math.max(1, Number(res?.totalPages ?? 1));
    });
  }

  applyFilters(): void {
    this.load(0);
  }

  resetFilters(): void {
    this.filters = { status: '', businessId: '' };
    this.load(0);
  }

  canMark(payment: Record<string, unknown>): boolean {
    return ['DUE', 'OVERDUE', 'PENDING_CONFIRMATION'].includes(String(payment['status'] ?? ''));
  }

  openMarkPaid(payment: Record<string, unknown>): void {
    this.selectedPayment = payment;
    this.paymentForm = { paymentDate: this.today(), paymentMode: 'GPAY', transactionReference: '', remarks: '' };
    this.markPaidOpen = true;
  }

  closeMarkPaid(): void {
    this.markPaidOpen = false;
    this.selectedPayment = null;
  }

  markPaid(): void {
    if (!this.selectedPayment) return;
    this.api.markPaid(this.selectedPayment['paymentId'] as number, {
      payment_date: this.paymentForm.paymentDate,
      payment_mode: this.paymentForm.paymentMode,
      transaction_reference: this.paymentForm.transactionReference || null,
      remarks: this.paymentForm.remarks || null,
    }).subscribe({
      next: () => {
        this.toastr.success('Payment marked as paid');
        this.closeMarkPaid();
        this.load(this.page);
      },
      error: (err) => this.toastr.error(err?.error?.message || 'Failed'),
    });
  }

  waive(payment: Record<string, unknown>): void {
    this.api.markWaived(payment['paymentId'] as number, {
      payment_date: this.today(),
      payment_mode: 'GPAY',
      remarks: 'Waived by platform admin',
    }).subscribe({
      next: () => {
        this.toastr.success('Payment waived');
        this.load(this.page);
      },
      error: (err) => this.toastr.error(err?.error?.message || 'Failed'),
    });
  }

  rupee(value: unknown): string {
    return Number(value ?? 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 2 });
  }

  private today(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
}
