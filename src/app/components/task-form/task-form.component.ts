import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { TaskService, Task, TaskRequest, Priority } from '../../services/task.service';
import { SEED_USERS, SEED_CATEGORIES } from '../../services/seed.data';

@Component({ selector: 'app-task-form', templateUrl: './task-form.component.html', styleUrls: ['./task-form.component.scss'] })
export class TaskFormComponent implements OnInit {
  @Input()  existingTask?: Task;
  @Output() saved     = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  users = SEED_USERS; categories = SEED_CATEGORIES;
  priorities: Priority[] = ['LOW','MEDIUM','HIGH','CRITICAL'];
  error = ''; loading = false;

  form: TaskRequest = { title:'', description:'', priority:'MEDIUM', dueDate:null, categoryId:null, assigneeIds:[] };

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    if (this.existingTask) {
      this.form = { title: this.existingTask.title, description: this.existingTask.description,
        priority: this.existingTask.priority, dueDate: this.existingTask.dueDate,
        categoryId: null, assigneeIds: [] };
    }
  }

  isAssigned(id: number): boolean { return (this.form.assigneeIds ?? []).includes(id); }
  toggleAssignee(id: number): void {
    const ids = this.form.assigneeIds ?? [];
    this.form.assigneeIds = ids.includes(id) ? ids.filter((x: number) => x !== id) : [...ids, id];
  }
  initials(name: string): string { return name.split(' ').map((w: string) => w[0]).join('').slice(0,2).toUpperCase(); }
  avatarColor(name: string): string { const p=['#7C3AED','#2563EB','#059669','#D97706','#DC2626','#0891B2']; return p[name.charCodeAt(0)%p.length]; }

  submit(): void {
    if ((this.form.title ?? '').trim().length < 3) { this.error = 'Title must be at least 3 characters.'; return; }
    this.error = ''; this.loading = true;
    const call$ = this.existingTask
      ? this.taskService.updateTask(this.existingTask.id, this.form)
      : this.taskService.createTask(this.form);
    call$.subscribe({
      next:  () => { this.loading = false; this.saved.emit(); },
      error: (err: any) => { this.loading = false; this.error = err?.error?.message ?? 'Request failed.'; }
    });
  }
}
