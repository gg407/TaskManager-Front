import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task } from '../../services/task.service';

const PRIORITY_META: Record<string,any> = {
  CRITICAL: { accent: '#EF4444', bg: '#FEF2F2', text: '#991B1B' },
  HIGH:     { accent: '#F97316', bg: '#FFF7ED', text: '#9A3412' },
  MEDIUM:   { accent: '#6366F1', bg: '#EEF2FF', text: '#3730A3' },
  LOW:      { accent: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
};

@Component({ selector: 'app-task-card', templateUrl: './task-card.component.html', styleUrls: ['./task-card.component.scss'] })
export class TaskCardComponent {
  @Input()  task!: Task;
  @Output() openDetail = new EventEmitter<Task>();
  get pm() { return PRIORITY_META[this.task?.priority] ?? PRIORITY_META['LOW']; }
  get isOverdue(): boolean { const d=new Date().toISOString().split('T')[0]; return !!this.task?.dueDate&&this.task.dueDate<d&&this.task.status!=='DONE'; }
  get formattedDue(): string { return this.task?.dueDate ? new Date(this.task.dueDate).toLocaleDateString('en-US',{month:'short',day:'numeric'}) : ''; }
  get descSnippet(): string { const d=this.task?.description??''; return d.length>72?d.slice(0,72)+'…':d; }
  initials(e: string): string { return e.split('@')[0].slice(0,2).toUpperCase(); }
  avatarColor(e: string): string { const p=['#7C3AED','#2563EB','#059669','#D97706','#DC2626','#0891B2']; return p[(e?.charCodeAt(0)??0)%p.length]; }
}
