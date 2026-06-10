import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotifyService } from '../services/notify.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotifyService);

  if (auth.isAuthenticated()) {
    return true;
  }

  notify.show('Inicia sesion para continuar con tu compra.', 'info');
  return router.createUrlTree(['/login']);
};
