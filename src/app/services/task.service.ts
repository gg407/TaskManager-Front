import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type Priority   = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

// Mirrors TaskResponse.java
export interface Task {
  id:             number;
  title:          string;
  description:    string;
  status:         TaskStatus;
  priority:       Priority;
  dueDate:        string | null;
  categoryName:   string | null;
  creatorEmail:   string;
  assigneeEmails: string[];
  createdAt:      string;
  updatedAt:      string;
}

// Mirrors TaskRequest.java
export interface TaskRequest {
  title:        string;
  description?: string;
  priority:     Priority;
  dueDate?:     string | null;
  categoryId?:  number | null;
  assigneeIds?: number[];
}

// Mirrors CommentRequest.java
export interface CommentRequest { content: string; }

// Mirrors CommentResponse.java
export interface CommentResponse {
  id:          number;
  content:     string;
  authorEmail: string;
  createdAt:   string;
}

@Injectable({ providedIn: 'root' })
export class TaskService {

  private readonly API = `${environment.apiUrl}/api/v1/tasks`;
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {}

  // GET /api/v1/tasks?status=...
  loadTasks(status?: TaskStatus): Observable<Task[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<Task[]>(this.API, { params }).pipe(
      tap(tasks => this.tasksSubject.next(tasks))
    );
  }

  // GET /api/v1/tasks/my
  getMyTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.API}/my`);
  }

  // POST /api/v1/tasks
  createTask(request: TaskRequest): Observable<Task> {
    return this.http.post<Task>(this.API, request).pipe(
      tap(task => this.tasksSubject.next([...this.tasksSubject.value, task]))
    );
  }

  // PUT /api/v1/tasks/{id}
  updateTask(id: number, request: TaskRequest): Observable<Task> {
    return this.http.put<Task>(`${this.API}/${id}`, request).pipe(
      tap(updated => this.tasksSubject.next(
        this.tasksSubject.value.map(t => t.id === updated.id ? updated : t)
      ))
    );
  }

  // PATCH /api/v1/tasks/{id}/status?status=...
  updateStatus(id: number, status: TaskStatus): Observable<Task> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<Task>(`${this.API}/${id}/status`, null, { params }).pipe(
      tap(updated => this.tasksSubject.next(
        this.tasksSubject.value.map(t => t.id === updated.id ? updated : t)
      ))
    );
  }

  // POST /api/v1/tasks/{id}/assign/{userId}
  assignUser(taskId: number, userId: number): Observable<Task> {
    return this.http.post<Task>(`${this.API}/${taskId}/assign/${userId}`, null).pipe(
      tap(updated => this.tasksSubject.next(
        this.tasksSubject.value.map(t => t.id === updated.id ? updated : t)
      ))
    );
  }

  // DELETE /api/v1/tasks/{id}
  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => this.tasksSubject.next(this.tasksSubject.value.filter(t => t.id !== id)))
    );
  }

  // POST /api/v1/tasks/{taskId}/comments
  addComment(taskId: number, request: CommentRequest): Observable<CommentResponse> {
    return this.http.post<CommentResponse>(`${this.API}/${taskId}/comments`, request);
  }

  // GET /api/v1/tasks/{taskId}/comments
  getComments(taskId: number): Observable<CommentResponse[]> {
    return this.http.get<CommentResponse[]>(`${this.API}/${taskId}/comments`);
  }
}
