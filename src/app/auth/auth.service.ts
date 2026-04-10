import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core'
import { catchError, delay, Observable, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { CurrentUser } from './current-user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  httpClient = inject(HttpClient);
  baseUrl = environment.apiUrl + '/auth';

  currentUser = signal<CurrentUser | undefined>(undefined);


  /**
   * Load the current user information.
   * Called during application initialization in app.config.ts
   */
  loadCurrentUser(): void {
    this.httpClient.get<CurrentUser>(`${this.baseUrl}/me`).subscribe({
      next: (user) => this.currentUser.set(user),
      error: (error) => {
        console.error('Failed to load current user:', error);
        this.currentUser.set(undefined);
      }
    });
  }

  login({ username, password }: { username: string; password: string }): Observable<CurrentUser> {
    return this.httpClient.post<CurrentUser>(`${this.baseUrl}/login`, { username, password })
      .pipe(
        delay(3000),
        tap((user) => this.currentUser.set(user))
      );
  }

  register({ username, password }: { username: string; password: string }): Observable<CurrentUser> {
    return this.httpClient.post<CurrentUser>(`${this.baseUrl}/register`, { username, password })
      .pipe(
        delay(3000),
        tap((user) => this.currentUser.set(user))
      );
  }

  logout(): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUrl}/logout`, {})
      .pipe(
        delay(3000),
        tap(() => {
          this.currentUser.set(undefined);
        })
      );
  }

}
