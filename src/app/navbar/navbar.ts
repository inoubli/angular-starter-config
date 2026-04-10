import { Component, computed, effect, inject, Signal, signal } from '@angular/core'
import { NgOptimizedImage } from "@angular/common";
import { Button } from 'primeng/button';
import { Router, RouterLink } from "@angular/router";
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [NgOptimizedImage, Button, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  router = inject(Router);
  authService = inject(AuthService);

  readonly DARK_MODE_KEY = 'dark-mode';

  isLoggingOut = signal(false);
  isDark = signal(localStorage.getItem(this.DARK_MODE_KEY) === 'true');

  constructor() {
    effect(() => {
      const isDark = this.isDark();
      document.documentElement.classList.toggle('app-dark', isDark);
      localStorage.setItem(this.DARK_MODE_KEY, String(isDark));
    });
  }

  logout() {
    this.isLoggingOut.set(true);
    this.authService.logout().subscribe(() => {
      console.log('redirection...');
      void this.router.navigate(['/']);
      this.isLoggingOut.set(false);
    });
  }
}
