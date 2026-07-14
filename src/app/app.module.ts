// app.module.ts
import { NgModule }            from '@angular/core';
import { BrowserModule }       from '@angular/platform-browser';
import { FormsModule }         from '@angular/forms';
import { DragDropModule }      from '@angular/cdk/drag-drop';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import { AppRoutingModule }    from './app-routing.module';
import { AppComponent }        from './app.component';
import { AuthInterceptor }     from './interceptors/auth.interceptor';

import { NavbarComponent }     from './components/navbar/navbar.component';
import { KanbanBoardComponent }from './components/kanban-board/kanban-board.component';
import { TaskCardComponent }   from './components/task-card/task-card.component';
import { TaskDetailComponent } from './components/task-detail/task-detail.component';
import { TaskFormComponent }   from './components/task-form/task-form.component';
import { ListViewComponent }   from './components/list-view/list-view.component';
import { DashboardComponent }  from './components/dashboard/dashboard.component';
import { LoginComponent }      from './components/login/login.component';

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    KanbanBoardComponent,
    TaskCardComponent,
    TaskDetailComponent,
    TaskFormComponent,
    ListViewComponent,
    DashboardComponent,
    LoginComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    DragDropModule,
    HttpClientModule,
  ],
  providers: [
    // Registers AuthInterceptor globally — runs on EVERY HttpClient call
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
