// ============================================================
//  services/auth.service.ts  — fixed version
//
//  PROBLEM THAT WAS CAUSING "Invalid credentials":
//  The old code called GET /api/v1/tasks to verify login.
//  But Spring Security was blocking it BEFORE the credentials
//  were even set (race condition in localStorage).
//
//  FIX: Pass credentials directly in the verification call
//  instead of relying on the interceptor.
// ============================================================

import { Injectable }      from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment }     from '../../environments/environment';

export interface AuthUser {
  email: string;
  name:  string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly BASE = environment.apiUrl;
  private userSubject = new BehaviorSubject<AuthUser | null>(this.loadUser());
  currentUser$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {}

  get currentUser(): AuthUser | null { return this.userSubject.value; }
  get isLoggedIn():  boolean          { return !!localStorage.getItem('auth_credentials'); }

  // ── Login ─────────────────────────────────────────────────
  // Steps:
  // 1. Build the Basic Auth header directly (don't wait for interceptor)
  // 2. Call GET /api/v1/tasks with that header to verify
  // 3. If 200 → save credentials → navigate to kanban
  // 4. If 401 → show "Invalid credentials"
  login(email: string, password: string): Observable<any> {
    const credentials = btoa(`${email}:${password}`);

    // Build header manually for this specific call
    // (interceptor hasn't stored credentials yet)
    const headers = new HttpHeaders({
      'Authorization': `Basic ${credentials}`,
      'Content-Type':  'application/json',
    });

    return this.http.get<any[]>(`${this.BASE}/api/v1/tasks`, { headers }).pipe(
      tap(() => {
        // Only save AFTER successful response
        localStorage.setItem('auth_credentials', credentials);
        localStorage.setItem('auth_email', email);
        const user: AuthUser = { email, name: email.split('@')[0] };
        localStorage.setItem('auth_user', JSON.stringify(user));
        this.userSubject.next(user);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('auth_credentials');
    localStorage.removeItem('auth_email');
    localStorage.removeItem('auth_user');
    this.userSubject.next(null);
  }

  getCredentials(): string | null {
    return localStorage.getItem('auth_credentials');
  }

  private loadUser(): AuthUser | null {
    const raw = localStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
  }
}
