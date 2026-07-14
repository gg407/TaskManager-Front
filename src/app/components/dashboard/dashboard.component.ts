// components/dashboard/dashboard.component.ts — real HTTP
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { TaskService, Task, TaskStatus } from '../../services/task.service';
import { SEED_USERS, SEED_CATEGORIES } from '../../services/seed.data';

const STATUS_META: Record<TaskStatus, any> = {
  TODO:        { label: 'To do',       accent: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
  IN_PROGRESS: { label: 'In progress', accent: '#3B82F6', bg: '#EFF6FF', text: '#1D4ED8' },
  REVIEW:      { label: 'Review',      accent: '#F59E0B', bg: '#FFFBEB', text: '#92400E' },
  DONE:        { label: 'Done',        accent: '#10B981', bg: '#ECFDF5', text: '#065F46' },
};
const PRIORITY_META: Record<string,any> = {
  CRITICAL: { accent: '#EF4444', bg: '#FEF2F2', text: '#991B1B' },
  HIGH:     { accent: '#F97316', bg: '#FFF7ED', text: '#9A3412' },
  MEDIUM:   { accent: '#6366F1', bg: '#EEF2FF', text: '#3730A3' },
  LOW:      { accent: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
};

@Component({ selector: 'app-dashboard', templateUrl: './dashboard.component.html', styleUrls: ['./dashboard.component.scss'] })
export class DashboardComponent implements OnInit, OnDestroy {
  tasks: Task[] = []; users = SEED_USERS; categories = SEED_CATEGORIES;
  statusKeys   = Object.keys(STATUS_META)   as TaskStatus[];
  priorityKeys = ['CRITICAL','HIGH','MEDIUM','LOW'];
  selectedTask: Task | null = null; loading = false;
  private destroy$ = new Subject<void>();
  constructor(public taskService: TaskService) {}
  ngOnInit(): void {
    this.loading = true;
    this.taskService.loadTasks().pipe(takeUntil(this.destroy$), finalize(()=>this.loading=false)).subscribe();
    this.taskService.tasks$.pipe(takeUntil(this.destroy$)).subscribe(t => this.tasks = t);
  }
  get total()  { return this.tasks.length; }
  get done()   { return this.tasks.filter(t=>t.status==='DONE').length; }
  get pctDone(){ return this.total ? Math.round((this.done/this.total)*100) : 0; }
  get overdue(){ const d=new Date().toISOString().split('T')[0]; return this.tasks.filter(t=>t.dueDate&&t.dueDate<d&&t.status!=='DONE'); }
  get recent() { return [...this.tasks].sort((a,b)=>b.updatedAt>a.updatedAt?1:-1).slice(0,7); }
  countByStatus(s:TaskStatus)  { return this.tasks.filter(t=>t.status===s).length; }
  countByPriority(p:string)    { return this.tasks.filter(t=>t.priority===p).length; }
  countByCategory(n:string)    { return this.tasks.filter(t=>t.categoryName===n).length; }
  pct(c:number,of?:number)     { const d=of??this.total; return d?Math.min(100,Math.round((c/d)*100)):0; }
  statusMeta(s:TaskStatus)     { return STATUS_META[s]; }
  priorityMeta(p:string)       { return PRIORITY_META[p]; }
  statusIcon(s:TaskStatus)     { return {TODO:'○',IN_PROGRESS:'▶',REVIEW:'◎',DONE:'✓'}[s]??'○'; }
  formattedDate(iso:string)    { return new Date(iso).toLocaleDateString('en-US',{month:'short',day:'numeric'}); }
  formattedDue(t:Task)         { return t.dueDate?new Date(t.dueDate).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'—'; }
  initials(e:string)           { return e.split('@')[0].slice(0,2).toUpperCase(); }
  avatarColor(e:string)        { const p=['#7C3AED','#2563EB','#059669','#D97706','#DC2626','#0891B2']; return p[e.charCodeAt(0)%p.length]; }
  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }
}
