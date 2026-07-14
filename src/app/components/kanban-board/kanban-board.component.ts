import { Component, OnInit, OnDestroy } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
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
const VALID: Record<TaskStatus, TaskStatus[]> = {
  TODO:['IN_PROGRESS'], IN_PROGRESS:['REVIEW','TODO'], REVIEW:['DONE','IN_PROGRESS'], DONE:[],
};

export interface KanbanColumn { status: TaskStatus; label: string; accent: string; bg: string; text: string; tasks: Task[]; }

@Component({ selector: 'app-kanban-board', templateUrl: './kanban-board.component.html', styleUrls: ['./kanban-board.component.scss'] })
export class KanbanBoardComponent implements OnInit, OnDestroy {
  columns: KanbanColumn[] = (Object.keys(STATUS_META) as TaskStatus[]).map(s => ({ status: s, ...STATUS_META[s], tasks: [] }));
  loading = false;
  filterPriority = '';
  filterCategory = '';   // ← now a STRING (category name), matches Task.categoryName from backend
  showCreateForm = false; selectedTask: Task | null = null;
  categories = SEED_CATEGORIES;
  private allTasks: Task[] = [];
  private destroy$ = new Subject<void>();

  constructor(public taskService: TaskService) {}

  ngOnInit(): void {
    this.loading = true;
    this.taskService.loadTasks().pipe(takeUntil(this.destroy$), finalize(()=>this.loading=false)).subscribe();
    this.taskService.tasks$.pipe(takeUntil(this.destroy$)).subscribe(tasks => { this.allTasks = tasks; this.distribute(tasks); });
  }

  // FIX: category filter now actually applies, comparing against
  // task.categoryName (string) instead of a numeric id that never
  // matched anything coming back from the backend.
  distribute(tasks: Task[]): void {
    const pw = (p: string) => ({CRITICAL:4,HIGH:3,MEDIUM:2,LOW:1} as any)[p]??0;
    const filtered = tasks.filter(t =>
      (!this.filterPriority || t.priority === this.filterPriority) &&
      (!this.filterCategory || t.categoryName === this.filterCategory)
    );
    this.columns.forEach(col => {
      col.tasks = filtered.filter(t => t.status === col.status).sort((a,b) => pw(b.priority)-pw(a.priority));
    });
  }

  applyFilters(): void { this.distribute(this.allTasks); }

  openDetail(task: Task): void { this.selectedTask = task; }

  onDrop(event: CdkDragDrop<Task[]>, targetCol: KanbanColumn): void {
    if (event.previousContainer === event.container) { moveItemInArray(event.container.data, event.previousIndex, event.currentIndex); return; }
    const task = event.previousContainer.data[event.previousIndex];
    if (!VALID[task.status].includes(targetCol.status)) {
      alert(`Cannot move "${STATUS_META[task.status].label}" → "${targetCol.label}"\nAllowed: ${VALID[task.status].map((s:TaskStatus)=>STATUS_META[s].label).join(', ')||'none'}`);
      return;
    }
    transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    this.taskService.updateStatus(task.id, targetCol.status).subscribe({
      error: () => { transferArrayItem(event.container.data, event.previousContainer.data, event.currentIndex, event.previousIndex); alert('Status update failed — card reverted.'); }
    });
  }

  getColumnIds(): string[] { return this.columns.map(c => c.status); }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
