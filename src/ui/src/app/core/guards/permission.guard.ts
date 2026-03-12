import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { map, of, catchError } from 'rxjs';

export const permissionGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requiredPermission = route.data['permission'] as string;

  if (authService.isAuthenticated()) {
    if (!requiredPermission || authService.hasPermission(requiredPermission)) {
      return true;
    }
    return router.parseUrl('/');
  }

  return authService.fetchProfile().pipe(
    map(user => {
      if (!requiredPermission || authService.hasPermission(requiredPermission)) {
        return true;
      }
      return router.parseUrl('/');
    }),
    catchError(() => {
      return of(router.parseUrl('/login'));
    })
  );
};

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return authService.fetchProfile().pipe(
    map(() => true),
    catchError(() => {
      return of(router.parseUrl('/login'));
    })
  );
};
