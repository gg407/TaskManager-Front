// ============================================================
//  interceptors/auth.interceptor.ts
//
//  WHY THIS EXISTS:
//  Every backend endpoint is protected by Spring Security.
//  Instead of manually adding the Authorization header in every
//  service call, this interceptor automatically intercepts ALL
//  outgoing HttpClient requests and attaches the stored credentials.
//
//  HOW IT WORKS (the flow):
//
//  Angular Component
//      ↓  calls TaskService.getTasks()
//  TaskService
//      ↓  calls HttpClient.get("/api/v1/tasks")
//  AuthInterceptor (THIS FILE)
//      ↓  clones the request + adds "Authorization: Basic xxxx"
//  Spring Boot Backend
//      ↓  Spring Security validates the header
//      ↓  Calls SecurityContextHolder.getContext().getAuthentication().getName()
//      →  Returns the tasks for that user
// ============================================================

import { Injectable }                           from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable }                           from 'rxjs';
import { AuthService }                          from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const credentials = this.authService.getCredentials();

    if (credentials) {
      // Clone the request and attach the Authorization header
      const authReq = req.clone({
        setHeaders: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/json',
        }
      });
      return next.handle(authReq);
    }

    return next.handle(req);
  }
}
