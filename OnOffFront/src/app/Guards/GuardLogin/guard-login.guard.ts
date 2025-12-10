import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';

import { map } from 'rxjs/operators';
import { isAuthenticated } from '../../Services/auth/auth.selectors';

export const guardLoginGuard: CanActivateFn = (route, state) => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(isAuthenticated).pipe(
    map(auth => {
      if (auth) return true;
      return router.createUrlTree(['login']);
    })
  );
};
