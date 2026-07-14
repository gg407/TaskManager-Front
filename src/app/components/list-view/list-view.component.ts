// ============================================================
//  components/list-view/list-view.component.ts — real HTTP
// ============================================================
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { TaskService, Task, TaskStatus } from '../../services/task.service';
import { SEED_CATEGORIES } from '../../services/seed.data';

const STATUS_META: Record<TaskStatus, any> = {
  TODO:        { label: 'To do',       accent: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
  IN_PROGRESS: { label: 'In progress', accent: '#3B82F6', bg: '#EFF6FF', text: '#1D4ED8' },
  REVIEW:      { label: 'Review',      accent: '#F59E0B', bg: '#FFFBEB', text: '#92400E' },
  DONE:        { label: 'Done',        accent: '#10B981', bg: '#ECFDF5', text: '#065F46' },
};

type SortKey = 'priority' | 'dueDate' | 'title' | 'status';

@Component({
  selector: 'app-list-view',
  templateUrl: './list-view.component.html',
  styleUrls: ['./list-view.component.scss'],
})
export class ListViewComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  categories    = SEED_CATEGORIES;
  statusKeys    = Object.keys(STATUS_META) as TaskStatus[];
  filterStatus  = ''; filterCategory = ''; search = '';
  sortKey: SortKey = 'priority'; sortDir: 1 | -1 = 1;
  selectedTask: Task | null = null;
  showCreate    = false;
  loading       = false;

  private destroy$ = new Subject<void>();
  constructor(public taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
    this.taskService.tasks$.pipe(takeUntil(this.destroy$)).subscribe(t => this.tasks = t);
  }

  loadTasks(): void {
    this.loading = true;
    this.taskService.loadTasks()
      .pipe(takeUntil(this.destroy$), finalize(() => this.loading = false))
      .subscribe({ error: e => console.error(e) });
  }

  private pw(p: string): number { return ({CRITICAL:4,HIGH:3,MEDIUM:2,LOW:1} as any)[p] ?? 0; }

  get filtered(): Task[] {
    const today = new Date().toISOString().split('T')[0];
    return [...this.tasks]
      .filter(t =>
        (!this.filterStatus   || t.status === this.filterStatus) &&
        (!this.search || t.title.toLowerCase().includes(this.search.toLowerCase()))
      )
      .sort((a, b) => {
        let c = 0;
        if (this.sortKey === 'priority') c = this.pw(b.priority) - this.pw(a.priority);
        else if (this.sortKey === 'dueDate') c = (a.dueDate ?? 'z') > (b.dueDate ?? 'z') ? 1 : -1;
        else if (this.sortKey === 'title') c = a.title.localeCompare(b.title);
        else if (this.sortKey === 'status') {
          const o = ['TODO','IN_PROGRESS','REVIEW','DONE'];
          c = o.indexOf(a.status) - o.indexOf(b.status);
        }
        return c * this.sortDir;
      });
  }

  toggleSort(k: SortKey): void { this.sortKey === k ? this.sortDir = this.sortDir === 1 ? -1 : 1 : (this.sortKey = k, this.sortDir = 1); }
  statusLabel(s: TaskStatus)  { return STATUS_META[s]?.label; }
  statusAccent(s: TaskStatus) { return STATUS_META[s]?.accent; }
  statusBg(s: TaskStatus)     { return STATUS_META[s]?.bg; }
  statusText(s: TaskStatus)   { return STATUS_META[s]?.text; }
  isOverdue(t: Task): boolean { const d = new Date().toISOString().split('T')[0]; return !!t.dueDate && t.dueDate < d && t.status !== 'DONE'; }
  formattedDue(t: Task): string { return t.dueDate ? new Date(t.dueDate).toLocaleDateString('en-US',{month:'short',day:'numeric'}) : '—'; }
  initials(e: string): string { return e.split('@')[0].slice(0,2).toUpperCase(); }
  avatarColor(e: string): string { const p=['#7C3AED','#2563EB','#059669','#D97706','#DC2626','#0891B2']; return p[e.charCodeAt(0)%p.length]; }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
