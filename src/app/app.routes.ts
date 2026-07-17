import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './login/login.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { BusinessesComponent } from './businesses/businesses.component';
import { BillingComponent } from './billing/billing.component';
import { PlansComponent } from './plans/plans.component';
import { BusinessTypesComponent } from './business-types/business-types.component';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'businesses', component: BusinessesComponent },
      { path: 'business-types', component: BusinessTypesComponent },
      { path: 'plans', component: PlansComponent },
      { path: 'billing', component: BillingComponent },
    ],
  },
  { path: '**', redirectTo: '/dashboard' },
];
