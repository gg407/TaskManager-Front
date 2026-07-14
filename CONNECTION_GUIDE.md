# كيف يتصل Angular Frontend بـ Spring Boot Backend
## دليل شرح الاتصال الكامل — Agile Task Manager

---

## 1. نظرة عامة على المعمارية

```
┌─────────────────────────────────────────────────────────────────┐
│                        المستخدم (Browser)                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP Requests
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Angular Frontend                              │
│                   (localhost:4200)                               │
│                                                                  │
│  Component  →  TaskService  →  AuthInterceptor  →  HttpClient   │
│                                                                  │
└──────────────────────────┬──────────────────────────────────────┘
                           │ REST API Calls
                           │ Authorization: Basic xxxxxxxx
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Spring Boot Backend                             │
│                   (localhost:8080)                               │
│                                                                  │
│  Spring Security  →  TaskController  →  TaskService  →  MySQL   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. ملفات Angular الجديدة (المضافة للاتصال)

```
src/app/
├── environments/
│   ├── environment.ts              ← عنوان الـ Backend (localhost:8080)
│   └── environment.production.ts  ← عنوان Production Server
│
├── services/
│   ├── task.service.ts    ← كل HTTP calls (GET/POST/PATCH/DELETE)
│   └── auth.service.ts    ← تسجيل الدخول وحفظ الـ credentials
│
├── interceptors/
│   └── auth.interceptor.ts  ← يضيف Authorization header لكل request
│
├── guards/
│   └── auth.guard.ts   ← يحمي الـ routes (redirect للـ login إذا غير مسجل)
│
└── components/
    └── login/           ← صفحة تسجيل الدخول الجديدة
```

---

## 3. شرح كل ملف بالتفصيل

### ملف 1: `environment.ts`
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080',  // ← عنوان الـ Backend
};
```
**الهدف:** بدل ما تكتب `http://localhost:8080` في كل ملف،
تكتبه مرة واحدة هنا. لما تنشر على Server، تغير في `environment.production.ts` فقط.

---

### ملف 2: `auth.service.ts` — الـ Login والـ Credentials

```
المستخدم يدخل email + password
         ↓
auth.service.ts يحول إلى base64:
  btoa("admin@example.com:admin123")  →  "YWRtaW5AZXhhbXBsZS5jb206YWRtaW4xMjM="
         ↓
يحفظها في localStorage
         ↓
يرسل GET /api/v1/tasks للتحقق من صحة الـ credentials
         ↓
إذا نجح → ينقل المستخدم إلى /kanban
إذا فشل → يعرض رسالة خطأ
```

**ليش HTTP Basic Auth؟**
لأن Spring Security في backend يستخدمه افتراضياً.
كل request يحتاج:
```
Authorization: Basic YWRtaW5AZXhhbXBsZS5jb206YWRtaW4xMjM=
```

---

### ملف 3: `auth.interceptor.ts` — السر الأهم في الاتصال

هذا الملف يعمل بشكل **تلقائي** على كل request:

```
Angular Component يطلب: GET /api/v1/tasks
         ↓
AuthInterceptor يلتقط الـ request
         ↓
يضيف header:  Authorization: Basic xxxxxxxx
         ↓
يرسل الـ request المعدّل للـ Backend
         ↓
Spring Security يتحقق من الـ header
         ↓
SecurityContextHolder.getContext().getAuthentication().getName()
  → يرجع email المستخدم
         ↓
TaskController ينفذ الـ method
```

**بدونه:** كل request يرجع 401 Unauthorized.
**معه:** كل component يشتغل بدون ما يحتاج يعرف شي عن الـ Authentication.

```typescript
// الكود الجوهري في auth.interceptor.ts
intercept(req: HttpRequest<any>, next: HttpHandler) {
  const credentials = this.authService.getCredentials();
  if (credentials) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Basic ${credentials}`
      }
    });
    return next.handle(authReq);  // ← أرسل الـ request المعدّل
  }
  return next.handle(req);
}
```

---

### ملف 4: `task.service.ts` — كل API Calls

كل method تقابل endpoint في الـ Backend:

| Angular Method        | HTTP         | Backend Endpoint                  | Backend Method           |
|-----------------------|--------------|-----------------------------------|--------------------------|
| `loadTasks(status?)`  | GET          | `/api/v1/tasks?status=TODO`       | `getTasks()`             |
| `getMyTasks()`        | GET          | `/api/v1/tasks/my`                | `getMyTasks()`           |
| `createTask(req)`     | POST         | `/api/v1/tasks`                   | `createTask()`           |
| `updateTask(id, req)` | PUT          | `/api/v1/tasks/{id}`              | (تحتاج تضيفه للـ backend)|
| `updateStatus(id, s)` | PATCH        | `/api/v1/tasks/{id}/status`       | `updateStatus()`         |
| `assignUser(tid,uid)` | POST         | `/api/v1/tasks/{id}/assign/{uid}` | `assignUser()`           |
| `deleteTask(id)`      | DELETE       | `/api/v1/tasks/{id}`              | `deleteTask()`           |
| `addComment(id, req)` | POST         | `/api/v1/tasks/{id}/comments`     | `addComment()`           |
| `getComments(id)`     | GET          | `/api/v1/tasks/{id}/comments`     | `getComments()`          |

---

### ملف 5: `auth.guard.ts` — حماية الـ Routes

```typescript
canActivate(): boolean {
  if (this.auth.isLoggedIn) return true;  // ← مسجل → اكمل
  this.router.navigate(['/login']);         // ← مو مسجل → الـ login
  return false;
}
```

في `app-routing.module.ts`:
```typescript
{ path: 'kanban', component: KanbanBoardComponent, canActivate: [AuthGuard] }
```

الآن إذا المستخدم حاول يفتح `/kanban` بدون login، يرجع تلقائياً لـ `/login`.

---

## 4. الـ BehaviorSubject Pattern — كيف تتزامن الـ Components

```
Backend يرجع Task[]
         ↓
task.service.ts يحفظها في:
  private tasksSubject = new BehaviorSubject<Task[]>([]);
         ↓
كل Component مشترك في tasks$:
  this.taskService.tasks$.subscribe(tasks => this.tasks = tasks)
         ↓
لما تحدث أي تغيير (إضافة/حذف/تعديل):
  this.tasksSubject.next(updatedTasks)
         ↓
كل الـ Components تتحدث فوراً تلقائياً
```

مثال عملي:
1. المستخدم ينشئ Task في **KanbanBoard**
2. `createTask()` ترسل POST للـ Backend
3. الـ Backend يرجع الـ Task الجديد
4. `tasksSubject.next([...oldTasks, newTask])` يُحدّث الـ BehaviorSubject
5. **ListView** و **Dashboard** يتحدثان تلقائياً بدون أي كود إضافي

---

## 5. ما تحتاج تعمله في الـ Backend

### أ) تفعيل CORS (ضروري جداً!)

بدون هذا، المتصفح سيرفض **كل** الـ requests من Angular.

أضف هذا الكلاس في الـ Backend:

```java
// src/main/java/com/project/wallet/taskmanager/config/CorsConfig.java

package com.project.wallet.taskmanager.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins(
                "http://localhost:4200",   // Angular dev server
                "http://localhost:4201",   // Angular (alternative port)
                "http://YOUR_DEPLOY_URL"  // Production URL
            )
            .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true)
            .maxAge(3600);
    }
}
```

### ب) إضافة endpoint للـ PUT (تعديل Task)

في `TaskController.java` أضف:
```java
@PutMapping("/{id}")
@PreAuthorize("isAuthenticated()")
public ResponseEntity<TaskResponse> updateTask(
    @PathVariable Long id,
    @Valid @RequestBody TaskRequest request) {
    return ResponseEntity.ok(taskService.updateTask(id, request));
}
```

في `TaskService.java` أضف:
```java
@Transactional
public TaskResponse updateTask(Long taskId, TaskRequest request) {
    Task task = taskRepository.findById(taskId)
        .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));
    task.setTitle(request.getTitle());
    task.setDescription(request.getDescription());
    task.setPriority(request.getPriority());
    task.setDueDate(request.getDueDate());
    return mapToResponse(taskRepository.save(task));
}
```

### ج) إضافة CommentController

```java
// src/.../controller/CommentController.java

@RestController
@RequestMapping("/api/v1/tasks/{taskId}/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CommentResponse> addComment(
        @PathVariable Long taskId,
        @Valid @RequestBody CommentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(commentService.addComment(taskId, request));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<CommentResponse>> getComments(
        @PathVariable Long taskId) {
        return ResponseEntity.ok(commentService.getTaskComments(taskId));
    }
}
```

---

## 6. خطوات تشغيل المشروع كاملاً

```
الخطوة 1: تشغيل الـ Backend
─────────────────────────────
cd ecommerce-wallet
# تأكد من إعدادات MySQL في application.properties
./mvnw spring-boot:run
# أو: mvn spring-boot:run
# يشتغل على: http://localhost:8080

الخطوة 2: تشغيل الـ Frontend
─────────────────────────────
cd agile-task-manager
npm install
ng serve
# يشتغل على: http://localhost:4200

الخطوة 3: تسجيل الدخول
─────────────────────────────
افتح: http://localhost:4200
أدخل email + password (من قاعدة البيانات)
```

---

## 7. خريطة تدفق Request كاملة (مثال: سحب Task للـ Review)

```
المستخدم يسحب Task من "In Progress" إلى "Review"
         ↓
kanban-board.component.ts → onDrop()
         ↓
تحقق: VALID_TRANSITIONS['IN_PROGRESS'].includes('REVIEW') = true ✓
         ↓
Optimistic UI: يحرك الكارت فوراً في الواجهة
         ↓
taskService.updateStatus(taskId, 'REVIEW')
         ↓
HttpClient.patch('/api/v1/tasks/5/status?status=REVIEW', null)
         ↓
AuthInterceptor يضيف: Authorization: Basic xxxxxx
         ↓
Spring Security يتحقق من الـ credentials
         ↓
TaskController.updateStatus(5, REVIEW)
         ↓
TaskService.java: validateStatusTransition(IN_PROGRESS, REVIEW) ✓
         ↓
task.setStatus(REVIEW) → taskRepository.save(task)
         ↓
يرجع TaskResponse JSON
         ↓
Angular: tasksSubject.next(updatedTasks)
         ↓
KanbanBoard + ListView + Dashboard تتحدث تلقائياً ✓

لو فشل الـ Request:
         ↓
error handler في onDrop() يعكس الحركة (Rollback)
  transferArrayItem(target → source)   ← يرجع الكارت لمكانه
```

---

## 8. الـ DTOs — ما يرسله Angular وما يستقبله

### ما يرسله Angular (TaskRequest):
```json
POST /api/v1/tasks
{
  "title": "Fix login bug",
  "description": "Session expires too fast",
  "priority": "HIGH",
  "dueDate": "2025-07-15",
  "categoryId": 2,
  "assigneeIds": [3, 4]
}
```

### ما يستقبله Angular (TaskResponse):
```json
{
  "id": 10,
  "title": "Fix login bug",
  "description": "Session expires too fast",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2025-07-15",
  "categoryName": "Backend",
  "creatorEmail": "admin@taskmanager.com",
  "assigneeEmails": ["bob@taskmanager.com", "carol@taskmanager.com"],
  "createdAt": "2025-06-29T10:00:00",
  "updatedAt": "2025-06-29T10:00:00"
}
```

---

## 9. ملخص سريع — الفرق قبل وبعد

| الجانب              | قبل (In-Memory)              | بعد (Real Backend)                      |
|---------------------|------------------------------|-----------------------------------------|
| البيانات            | SEED_TASKS في Angular        | MySQL عبر JPA                           |
| الـ Authentication  | لا يوجد                      | Spring Security + Basic Auth            |
| الـ HTTP            | BehaviorSubject مباشر        | HttpClient + AuthInterceptor            |
| الـ Routes          | مفتوحة للجميع               | محمية بـ AuthGuard                      |
| الـ Comments        | في الـ State                 | GET/POST /api/v1/tasks/{id}/comments    |
| الـ Status          | تحقق في Angular فقط          | تحقق في Angular + Backend               |
| الـ Error Handling  | alert() بسيط                 | HTTP error codes + rollback             |
