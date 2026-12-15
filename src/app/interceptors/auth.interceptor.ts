import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const http = inject(HttpClient);
  const router = inject(Router);
  const isAuthEndpoint = req.url.includes('/api/multi-auth/login') || req.url.includes('/api/multi-auth/refresh-token');
  const token = localStorage.getItem('admin_access_token');
  const authReq =
    token && req.url.includes('/api/') && !isAuthEndpoint
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((error) => {
      // 401 = session; 403 = permission — only refresh/logout on 401.
      const isAuthError = error instanceof HttpErrorResponse && error.status === 401;
      const alreadyRetried = req.headers.get('x-refresh-retried') === 'true';
      const refreshToken = localStorage.getItem('admin_refresh_token');

      if (!isAuthError || isAuthEndpoint) {
        return throwError(() => error);
      }
      if (alreadyRetried || !refreshToken) {
        clearAdminSession(router);
        return throwError(() => error);
      }

      return http
        .post<{ accessToken: string; refreshToken?: string }>('/api/multi-auth/refresh-token', { refreshToken })
        .pipe(
          switchMap((response) => {
            localStorage.setItem('admin_access_token', response.accessToken);
            if (response.refreshToken) {
              localStorage.setItem('admin_refresh_token', response.refreshToken);
            }
            return next(
              req.clone({
                setHeaders: {
                  Authorization: `Bearer ${response.accessToken}`,
                  'x-refresh-retried': 'true',
                },
              }),
            );
          }),
          catchError((refreshError) => {
            clearAdminSession(router);
            return throwError(() => refreshError);
          }),
        );
    }),
  );
};

function clearAdminSession(router: Router): void {
  localStorage.removeItem('admin_access_token');
  localStorage.removeItem('admin_refresh_token');
  void router.navigate(['/login']);
}
