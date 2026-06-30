import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { API_URL } from './api.config';
import { AuthTokens, UserProfile } from './models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenKey = 'platzi_access_token';
  private readonly refreshKey = 'platzi_refresh_token';
  private readonly userKey = 'platzi_user_profile';
  private readonly userSignal = signal<UserProfile | null>(this.readStoredUser());

  readonly currentUser = computed(() => this.userSignal());

  login(email: string, password: string): Observable<UserProfile> {
    return this.http.post<AuthTokens>(`${API_URL}/auth/login`, { email, password }).pipe(
      tap((tokens) => this.storeTokens(tokens)),
      switchMap(() => this.profile()),
      tap((user) => this.storeUser(user))
    );
  }

  profile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${API_URL}/auth/profile`);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshKey);
    localStorage.removeItem(this.userKey);
    this.userSignal.set(null);
  }

  accessToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return Boolean(this.accessToken());
  }

  private storeTokens(tokens: AuthTokens): void {
    localStorage.setItem(this.tokenKey, tokens.access_token);
    localStorage.setItem(this.refreshKey, tokens.refresh_token);
  }

  private storeUser(user: UserProfile): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.userSignal.set(user);
  }

  private readStoredUser(): UserProfile | null {
    const stored = localStorage.getItem(this.userKey);

    if (!stored) {
      return null;
    }

    try {
      return JSON.parse(stored) as UserProfile;
    } catch {
      return null;
    }
  }
}
