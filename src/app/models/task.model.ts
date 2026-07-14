// ============================================================
//  models/task.model.ts
//  Domain model — mirrors Task.java, User, Category, Comment
//  (Spring Boot: com.taskmanager.model.*)
// ============================================================

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type Priority   = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type UserRole   = 'ADMIN' | 'USER';

export interface User {
  id:    number;
  name:  string;
  email: string;
  role:  UserRole;
}

export interface Category {
  id:   number;
  name: string;
}

export interface Comment {
  id:        number;
  content:   string;
  authorId:  number;
  createdAt: string;
}

export interface Task {
  id:          number;
  title:       string;
  description: string;
  status:      TaskStatus;
  priority:    Priority;
  dueDate:     string | null;
  categoryId:  number | null;
  creatorId:   number;
  assigneeIds: number[];
  comments:    Comment[];
  createdAt:   string;
  updatedAt:   string;
}

// Mirrors TaskRequest.java DTO
export interface TaskRequest {
  title:       string;
  description: string;
  priority:    Priority;
  dueDate:     string | null;
  categoryId:  number | null;
  assigneeIds: number[];
}

// State machine — mirrors validateStatusTransition() in TaskService.java
export const VALID_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  TODO:        ['IN_PROGRESS'],
  IN_PROGRESS: ['REVIEW', 'TODO'],
  REVIEW:      ['DONE', 'IN_PROGRESS'],
  DONE:        [],
};

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1,
};

export const STATUS_META: Record<TaskStatus, { label: string; accent: string; bg: string; text: string }> = {
  TODO:        { label: 'To do',       accent: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
  IN_PROGRESS: { label: 'In progress', accent: '#3B82F6', bg: '#EFF6FF', text: '#1D4ED8' },
  REVIEW:      { label: 'Review',      accent: '#F59E0B', bg: '#FFFBEB', text: '#92400E' },
  DONE:        { label: 'Done',        accent: '#10B981', bg: '#ECFDF5', text: '#065F46' },
};

export const PRIORITY_META: Record<Priority, { accent: string; bg: string; text: string }> = {
  CRITICAL: { accent: '#EF4444', bg: '#FEF2F2', text: '#991B1B' },
  HIGH:     { accent: '#F97316', bg: '#FFF7ED', text: '#9A3412' },
  MEDIUM:   { accent: '#6366F1', bg: '#EEF2FF', text: '#3730A3' },
  LOW:      { accent: '#94A3B8', bg: '#F8FAFC', text: '#475569' },
};
