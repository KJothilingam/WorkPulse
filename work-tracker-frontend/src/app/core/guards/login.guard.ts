import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

/** If already signed in, skip the login screen. */
export const loginGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.refreshMe().pipe(
    map((m) => {
      if (m.authenticated) {
        router.navigateByUrl('/dashboard', { replaceUrl: true });
        return false;
      }
      return true;
    }),
    catchError(() => of(true)),
  );
};
