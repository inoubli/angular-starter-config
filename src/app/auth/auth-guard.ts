import { inject } from '@angular/core/primitives/di';
import { CanActivateFn, Router } from '@angular/router'
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);
  
  if (!authService.currentUser()) {
    void router.navigate(['/auth']);
    return false;
  }
  
  return true;
}
