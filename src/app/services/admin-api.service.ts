import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly baseUrl = this.resolveBaseUrl();

  constructor(private readonly http: HttpClient) {}

  /** Localhost uses ng proxy; prod uses same-origin /api/; LAN hits :8085 directly. */
  private resolveBaseUrl(): string {
    if (typeof window === 'undefined') {
      return '/api/';
    }
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return '/api/';
    }
    if (host === 'mybatchly.in' || host === 'www.mybatchly.in') {
      return '/api/';
    }
    return `http://${host}:8085/api/`;
  }

  login(payload: { email: string; password: string; appContext: string }): Observable<unknown> {
    return this.http.post(this.baseUrl + 'multi-auth/login', payload);
  }

  getDashboard(): Observable<unknown> {
    return this.http.get(this.baseUrl + 'admin/dashboard');
  }

  getBusinesses(page = 0, size = 10, active?: boolean, search?: string): Observable<unknown> {
    const params = [`page=${page}`, `size=${size}`];
    if (active !== undefined) params.push(`active=${active}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    return this.http.get(this.baseUrl + 'admin/businesses?' + params.join('&'));
  }

  getBusinessDetail(businessId: number | string): Observable<unknown> {
    return this.http.get(this.baseUrl + 'admin/businesses/' + businessId);
  }

  activateBusiness(businessId: number | string): Observable<unknown> {
    return this.http.patch(this.baseUrl + 'admin/businesses/' + businessId + '/activate', {});
  }

  deactivateBusiness(businessId: number | string): Observable<unknown> {
    return this.http.patch(this.baseUrl + 'admin/businesses/' + businessId + '/deactivate', {});
  }

  getPayments(page = 0, size = 10, filters: Record<string, string> = {}): Observable<unknown> {
    const params = [`page=${page}`, `size=${size}`];
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.push(`${k}=${encodeURIComponent(v)}`);
    });
    return this.http.get(this.baseUrl + 'admin/subscription-payments?' + params.join('&'));
  }

  generateMonthlyDue(subscriptionId: number | string): Observable<unknown> {
    return this.http.post(this.baseUrl + 'admin/business-subscriptions/' + subscriptionId + '/generate-monthly-due', {});
  }

  markPaid(paymentId: number | string, payload: Record<string, unknown>): Observable<unknown> {
    return this.http.put(this.baseUrl + 'admin/subscription-payments/' + paymentId + '/mark-paid', payload);
  }

  markWaived(paymentId: number | string, payload: Record<string, unknown>): Observable<unknown> {
    return this.http.put(this.baseUrl + 'admin/subscription-payments/' + paymentId + '/mark-waived', payload);
  }

  changePlan(payload: Record<string, unknown>): Observable<unknown> {
    return this.http.post(this.baseUrl + 'admin/business-subscriptions/change-plan', payload);
  }

  updateSubscriptionStatus(subscriptionId: number | string, status: string): Observable<unknown> {
    return this.http.patch(this.baseUrl + 'admin/business-subscriptions/' + subscriptionId + '/status', { status });
  }

  getPlans(includeInactive = true): Observable<unknown> {
    return this.http.get(this.baseUrl + 'admin/plans?includeInactive=' + includeInactive);
  }

  createPlan(payload: Record<string, unknown>): Observable<unknown> {
    return this.http.post(this.baseUrl + 'admin/plans', payload, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  updatePlan(planId: number | string, payload: Record<string, unknown>): Observable<unknown> {
    return this.http.put(this.baseUrl + 'admin/plans/' + planId, payload, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  deletePlan(planId: number | string): Observable<unknown> {
    return this.http.delete(this.baseUrl + 'admin/plans/' + planId);
  }

  getBillingCycles(): Observable<unknown> {
    return this.http.get(this.baseUrl + 'admin/billing-cycles');
  }

  getBusinessTypes(includeInactive = true): Observable<unknown> {
    return this.http.get(this.baseUrl + 'admin/business-types?includeInactive=' + includeInactive);
  }

  createBusinessType(payload: Record<string, unknown>): Observable<unknown> {
    return this.http.post(this.baseUrl + 'admin/business-types', payload, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  updateBusinessType(businessTypeId: number | string, payload: Record<string, unknown>): Observable<unknown> {
    return this.http.put(this.baseUrl + 'admin/business-types/' + businessTypeId, payload, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  deleteBusinessType(businessTypeId: number | string): Observable<unknown> {
    return this.http.delete(this.baseUrl + 'admin/business-types/' + businessTypeId);
  }
}
