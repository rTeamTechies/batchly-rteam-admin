import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AdminApiService } from '../services/admin-api.service';

type PlanRow = Record<string, unknown> & {
  planId?: number;
  name?: string;
  description?: string;
  active?: boolean;
  pricing?: Array<Record<string, unknown>>;
};

type PricingFormRow = {
  planPricingId: number | null;
  billingCycleId: number;
  cycleLabel: string;
  price: number | null;
  currency: string;
  active: boolean;
  included: boolean;
};

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './plans.component.html',
  styleUrl: './plans.component.scss',
})
export class PlansComponent implements OnInit {
  plans: PlanRow[] = [];
  billingCycles: Array<Record<string, unknown>> = [];
  includeInactive = true;

  planModalOpen = false;
  deletePlanModalOpen = false;
  saving = false;

  editingPlan: PlanRow | null = null;
  planForm = { name: '', description: '', active: true };
  pricingRows: PricingFormRow[] = [];

  deletePlanTarget: PlanRow | null = null;

  constructor(
    private readonly api: AdminApiService,
    private readonly toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.loadBillingCycles();
    this.loadPlans();
  }

  loadPlans(): void {
    this.api.getPlans(this.includeInactive).subscribe({
      next: (res: any) => {
        this.plans = Array.isArray(res?.data) ? res.data : [];
      },
      error: (err) => this.toastr.error(err?.error?.message || 'Unable to load plans'),
    });
  }

  loadBillingCycles(): void {
    this.api.getBillingCycles().subscribe({
      next: (res: any) => {
        this.billingCycles = Array.isArray(res?.data) ? res.data : [];
      },
      error: () => {
        this.billingCycles = [];
      },
    });
  }

  openCreatePlan(): void {
    if (!this.billingCycles.length) {
      this.toastr.error('Billing cycles are not loaded yet. Please try again.');
      return;
    }
    this.editingPlan = null;
    this.planForm = { name: '', description: '', active: true };
    this.pricingRows = this.buildPricingRows([]);
    this.planModalOpen = true;
  }

  openEditPlan(plan: PlanRow): void {
    if (!this.billingCycles.length) {
      this.toastr.error('Billing cycles are not loaded yet. Please try again.');
      return;
    }
    this.editingPlan = plan;
    this.planForm = {
      name: String(plan['name'] ?? ''),
      description: String(plan['description'] ?? ''),
      active: Boolean(plan['active']),
    };
    this.pricingRows = this.buildPricingRows(this.pricingList(plan));
    this.planModalOpen = true;
  }

  closePlanModal(): void {
    if (this.saving) return;
    this.planModalOpen = false;
    this.editingPlan = null;
    this.pricingRows = [];
  }

  savePlan(): void {
    if (!this.planForm.name.trim()) {
      this.toastr.error('Plan name is required');
      return;
    }

    const pricing = this.pricingRows
      .filter((row) => row.included)
      .map((row) => {
        if (row.price == null || Number(row.price) < 0) {
          return null;
        }
        return {
          plan_pricing_id: row.planPricingId,
          billing_cycle_id: row.billingCycleId,
          price: Number(row.price),
          currency: (row.currency || 'INR').toUpperCase(),
          active: row.active,
        };
      });

    if (pricing.some((row) => row == null)) {
      this.toastr.error('Enter a valid price (0 or greater) for every selected billing cycle');
      return;
    }
    if (!pricing.length) {
      this.toastr.error('Select at least one billing cycle with pricing');
      return;
    }

    this.saving = true;
    const payload = {
      name: this.planForm.name.trim(),
      description: this.planForm.description.trim() || null,
      active: this.planForm.active,
      pricing,
    };
    const request = this.editingPlan?.planId
      ? this.api.updatePlan(this.editingPlan.planId, payload)
      : this.api.createPlan(payload);

    request.subscribe({
      next: () => {
        this.toastr.success(this.editingPlan ? 'Plan updated' : 'Plan created');
        this.saving = false;
        this.closePlanModal();
        this.loadPlans();
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(err?.error?.message || 'Unable to save plan');
      },
    });
  }

  openDeletePlan(plan: PlanRow): void {
    this.deletePlanTarget = plan;
    this.deletePlanModalOpen = true;
  }

  closeDeletePlan(): void {
    if (this.saving) return;
    this.deletePlanModalOpen = false;
    this.deletePlanTarget = null;
  }

  confirmDeletePlan(): void {
    if (!this.deletePlanTarget?.planId) return;
    this.saving = true;
    this.api.deletePlan(this.deletePlanTarget.planId).subscribe({
      next: () => {
        this.toastr.success('Plan deleted');
        this.saving = false;
        this.closeDeletePlan();
        this.loadPlans();
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(err?.error?.message || 'Unable to delete plan');
      },
    });
  }

  pricingList(plan: PlanRow): Array<Record<string, unknown>> {
    return Array.isArray(plan['pricing']) ? (plan['pricing'] as Array<Record<string, unknown>>) : [];
  }

  rupee(value: unknown): string {
    return Number(value ?? 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    });
  }

  private buildPricingRows(existing: Array<Record<string, unknown>>): PricingFormRow[] {
    const byCycle = new Map<number, Record<string, unknown>>();
    existing.forEach((row) => {
      const cycleId = Number(row['billingCycleId']);
      if (cycleId) byCycle.set(cycleId, row);
    });

    return this.billingCycles.map((cycle) => {
      const cycleId = Number(cycle['billingCycleId']);
      const match = byCycle.get(cycleId);
      return {
        planPricingId: match ? Number(match['planPricingId']) : null,
        billingCycleId: cycleId,
        cycleLabel: String(cycle['displayName'] || cycle['cycleCode'] || cycleId),
        price: match ? Number(match['price']) : 0,
        currency: match ? String(match['currency'] || 'INR') : 'INR',
        active: match ? Boolean(match['active']) : true,
        included: !!match || !this.editingPlan,
      };
    });
  }
}
