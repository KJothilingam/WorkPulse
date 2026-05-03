import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthUserResponse, MeResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  /** Display name when signed in. */
  readonly user = signal<string | null>(null);

  /** True after the first /api/auth/me check completes (success or anonymous). */
  readonly sessionChecked = signal(false);

  refreshMe(): Observable<MeResponse> {
    return this.http.get<MeResponse>('/api/auth/me').pipe(
      tap((m) => {
        this.user.set(m.authenticated && m.username ? m.username : null);
        this.sessionChecked.set(true);
      }),
    );
  }

  login(username: string, password: string): Observable<AuthUserResponse> {
    return this.http.post<AuthUserResponse>('/api/auth/login', { username, password }).pipe(
      tap((r) => this.user.set(r.username)),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}).pipe(
      tap(() => {
        this.user.set(null);
        this.sessionChecked.set(true);
      }),
    );
  }
}
