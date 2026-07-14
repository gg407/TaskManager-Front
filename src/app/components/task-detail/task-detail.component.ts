// ============================================================
//  components/task-detail/task-detail.component.ts
//  Uses real HTTP calls for comments, status transitions, delete.
// ============================================================
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TaskService, Task, TaskStatus, CommentResponse } from '../../services/task.service';
import { SEED_USERS, SEED_CATEGORIES } from '../../services/seed.data';

const STATUS_META: Record<TaskStatus, { label: string; accent: string; bg: string; text: string }> = {
  TODO:        { label: 'To do',       accent: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
  IN_PROGRESS: { label: 'In progress', accent: '#3B82F6', bg: '#EFF6FF', text: '#1D4ED8' },
  REVIEW:      { label: 'Review',      accent: '#F59E0B', bg: '#FFFBEB', text: '#92400E' },
  DONE:        { label: 'Done',        accent: '#10B981', bg: '#ECFDF5', text: '#065F46' },
};

const VALID_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  TODO: ['IN_PROGRESS'], IN_PROGRESS: ['REVIEW', 'TODO'],
  REVIEW: ['DONE', 'IN_PROGRESS'], DONE: [],
};

@Component({
  selector: 'app-task-detail',
  templateUrl: './task-detail.component.html',
  styleUrls: ['./task-detail.component.scss'],
})
export class TaskDetailComponent implements OnInit, OnDestroy {
  @Input()  task!: Task;
  @Output() close = new EventEmitter<void>();

  liveTask!: Task;
  comments: CommentResponse[] = [];
  commentText = '';
  editing     = false;
  loadingComments = false;
  categories = SEED_CATEGORIES;

  private destroy$ = new Subject<void>();

  constructor(public taskService: TaskService) {}

  ngOnInit(): void {
    // Sync liveTask from BehaviorSubject so status updates reflect immediately
    this.taskService.tasks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => {
        this.liveTask = tasks.find(t => t.id === this.task.id) ?? this.task;
      });

    this.loadComments();
  }

  // GET /api/v1/tasks/{taskId}/comments
  loadComments(): void {
    this.loadingComments = true;
    this.taskService.getComments(this.task.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next:  comments => { this.comments = comments; this.loadingComments = false; },
        error: ()       => { this.loadingComments = false; }
      });
  }

  get category()              { return this.categories.find(c => c.name === this.liveTask?.categoryName); }
  get allowedTransitions()    { return VALID_TRANSITIONS[this.liveTask?.status]; }
  statusMeta(s: TaskStatus)   { return STATUS_META[s]; }

  get isOverdue(): boolean {
    if (!this.liveTask?.dueDate) return false;
    return this.liveTask.dueDate < new Date().toISOString().split('T')[0] && this.liveTask.status !== 'DONE';
  }

  formattedDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  initials(email: string): string {
    return email.split('@')[0].slice(0, 2).toUpperCase();
  }

  avatarColor(email: string): string {
    const p = ['#7C3AED','#2563EB','#059669','#D97706','#DC2626','#0891B2'];
    return p[email.charCodeAt(0) % p.length];
  }

  // PATCH /api/v1/tasks/{id}/status?status=...
  moveStatus(newStatus: TaskStatus): void {
    this.taskService.updateStatus(this.liveTask.id, newStatus).subscribe({
      error: err => alert(`Status update failed: ${err.error?.message ?? err.message}`)
    });
  }

  // POST /api/v1/tasks/{taskId}/comments
  postComment(): void {
    if (!this.commentText.trim()) return;
    const content = this.commentText.trim();
    this.commentText = '';
    this.taskService.addComment(this.liveTask.id, { content }).subscribe({
      next:  c  => { this.comments = [...this.comments, c]; },
      error: err => { alert('Failed to post comment'); this.commentText = content; }
    });
  }

  // DELETE /api/v1/tasks/{id}
  deleteTask(): void {
    if (!confirm('Are you sure you want to delete this task?')) return;
    this.taskService.deleteTask(this.liveTask.id).subscribe({
      next:  () => this.close.emit(),
      error: err => alert(`Delete failed: ${err.error?.message ?? err.message}`)
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
