// ============================================================
//  services/seed.data.ts
//  In-memory seed data — replaces JPA / PostgreSQL layer.
//  Mirrors: TaskRepository, UserRepository, CategoryRepository
// ============================================================

import { User, Category, Task } from '../models/task.model';

export const SEED_USERS: User[] = [
  { id: 1, name: 'Admin User',    email: 'admin@taskmanager.com', role: 'ADMIN' },
  { id: 2, name: 'Alice Johnson', email: 'alice@taskmanager.com', role: 'USER'  },
  { id: 3, name: 'Bob Smith',     email: 'bob@taskmanager.com',   role: 'USER'  },
  { id: 4, name: 'Carol White',   email: 'carol@taskmanager.com', role: 'USER'  },
];

export const SEED_CATEGORIES: Category[] = [
  { id: 1, name: 'Frontend' },
  { id: 2, name: 'Backend'  },
  { id: 3, name: 'DevOps'   },
  { id: 4, name: 'Design'   },
  { id: 5, name: 'QA'       },
];

export const SEED_TASKS: Task[] = [
  {
    id: 1, title: 'Setup Angular project structure',
    description: 'Initialise Angular workspace with best-practice folder layout, configure routing module and lazy-loaded feature modules.',
    status: 'DONE', priority: 'HIGH', dueDate: '2025-06-01',
    categoryId: 1, creatorId: 1, assigneeIds: [2],
    comments: [
      { id: 1, content: 'Used Angular CLI 17 with standalone components flag.', authorId: 2, createdAt: '2025-05-28T10:00:00Z' },
    ],
    createdAt: '2025-05-20T08:00:00Z', updatedAt: '2025-06-01T16:00:00Z',
  },
  {
    id: 2, title: 'Implement Spring Boot domain model',
    description: 'Create Task, User, Category and Comment JPA entities with proper relationships, validation constraints, and Lombok annotations.',
    status: 'DONE', priority: 'CRITICAL', dueDate: '2025-06-05',
    categoryId: 2, creatorId: 1, assigneeIds: [3], comments: [],
    createdAt: '2025-05-22T09:00:00Z', updatedAt: '2025-06-05T14:00:00Z',
  },
  {
    id: 3, title: 'Build Kanban board with drag-and-drop',
    description: 'Implement Angular CDK drag-and-drop Kanban board with optimistic UI updates and rollback on network failure.',
    status: 'REVIEW', priority: 'HIGH', dueDate: '2025-06-15',
    categoryId: 1, creatorId: 1, assigneeIds: [2, 4],
    comments: [
      { id: 2, content: 'CdkDropListGroup working. Need to handle rollback edge cases.', authorId: 2, createdAt: '2025-06-10T11:00:00Z' },
      { id: 3, content: 'Rollback logic added in the error handler subscribe block.',    authorId: 4, createdAt: '2025-06-11T09:30:00Z' },
    ],
    createdAt: '2025-06-01T10:00:00Z', updatedAt: '2025-06-11T09:30:00Z',
  },
  {
    id: 4, title: 'Implement JWT authentication',
    description: 'Configure Spring Security with JWT tokens, refresh token rotation, and role-based access control via @PreAuthorize.',
    status: 'IN_PROGRESS', priority: 'CRITICAL', dueDate: '2025-06-20',
    categoryId: 2, creatorId: 1, assigneeIds: [3], comments: [],
    createdAt: '2025-06-05T08:00:00Z', updatedAt: '2025-06-12T10:00:00Z',
  },
  {
    id: 5, title: 'Design task card component',
    description: 'Create reusable Angular task card with priority badge, assignee avatar strip and due-date indicator.',
    status: 'IN_PROGRESS', priority: 'MEDIUM', dueDate: '2025-06-18',
    categoryId: 4, creatorId: 1, assigneeIds: [4], comments: [],
    createdAt: '2025-06-06T09:00:00Z', updatedAt: '2025-06-13T08:00:00Z',
  },
  {
    id: 6, title: 'Configure Docker Compose',
    description: 'Set up Docker Compose with PostgreSQL, Spring Boot app and Nginx-served Angular frontend containers.',
    status: 'TODO', priority: 'MEDIUM', dueDate: '2025-06-25',
    categoryId: 3, creatorId: 1, assigneeIds: [], comments: [],
    createdAt: '2025-06-07T11:00:00Z', updatedAt: '2025-06-07T11:00:00Z',
  },
  {
    id: 7, title: 'Write API integration tests',
    description: 'Create JUnit 5 integration tests for all REST endpoints using MockMvc and Testcontainers.',
    status: 'TODO', priority: 'HIGH', dueDate: '2025-06-28',
    categoryId: 5, creatorId: 1, assigneeIds: [3], comments: [],
    createdAt: '2025-06-08T10:00:00Z', updatedAt: '2025-06-08T10:00:00Z',
  },
  {
    id: 8, title: 'Bulk status update endpoint',
    description: 'Add @Modifying bulk-update endpoint with transaction rollback on partial failure (bulkUpdateStatus in TaskRepository).',
    status: 'TODO', priority: 'LOW', dueDate: '2025-07-01',
    categoryId: 2, creatorId: 1, assigneeIds: [], comments: [],
    createdAt: '2025-06-09T09:00:00Z', updatedAt: '2025-06-09T09:00:00Z',
  },
  {
    id: 9, title: 'Overdue tasks dashboard widget',
    description: 'Surface tasks where dueDate < today AND status NOT IN (DONE) — mirrors findOverdueTasks in TaskRepository.',
    status: 'TODO', priority: 'MEDIUM', dueDate: '2025-06-10',
    categoryId: 1, creatorId: 2, assigneeIds: [2, 3], comments: [],
    createdAt: '2025-06-09T12:00:00Z', updatedAt: '2025-06-09T12:00:00Z',
  },
];
