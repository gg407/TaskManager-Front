// ============================================================
//  components/login/login.component.ts
//  Login page — calls AuthService.login() which hits the backend.
// ============================================================
import { Component } from '@angular/core';
import { Router }    from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls:  ['./login.component.scss'],
})
export class LoginComponent {
  email    = '';
  password = '';
  loading  = false;
  error    = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit(): void {
    if (!this.email || !this.password) {
      this.error = 'Please enter your email and password.';
      return;
    }
    this.loading = true;
    this.error   = '';
    this.auth.login(this.email, this.password).subscribe({
      next:  () => { this.loading = false; this.router.navigate(['/kanban']); },
      error: () => { this.loading = false; this.error = 'Invalid credentials. Please try again.'; },
    });
  }
}
