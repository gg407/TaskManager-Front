// navbar.component.ts — real HTTP, adds logout button
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';

@Component({ selector: 'app-navbar', templateUrl: './navbar.component.html', styleUrls: ['./navbar.component.scss'] })
export class NavbarComponent implements OnInit {
  inProgressCount$!: Observable<number>;
  overdueCount$!:    Observable<number>;
  get currentUser() { return this.auth.currentUser; }
  initials(name: string): string { return name ? name.split('@')[0].slice(0,2).toUpperCase() : '?'; }
  avatarColor(name: string): string { const p=['#7C3AED','#2563EB','#059669','#D97706','#DC2626','#0891B2']; return p[(name?.charCodeAt(0)??0)%p.length]; }
  constructor(private taskService: TaskService, private auth: AuthService, private router: Router) {}
  ngOnInit(): void {
    const today = new Date().toISOString().split('T')[0];
    this.inProgressCount$ = this.taskService.tasks$.pipe(map(t=>t.filter(x=>x.status==='IN_PROGRESS').length));
    this.overdueCount$    = this.taskService.tasks$.pipe(map(t=>t.filter(x=>x.dueDate&&x.dueDate<today&&x.status!=='DONE').length));
  }
  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
