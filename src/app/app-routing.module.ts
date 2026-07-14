import { NgModule }             from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { KanbanBoardComponent } from './components/kanban-board/kanban-board.component';
import { ListViewComponent }    from './components/list-view/list-view.component';
import { DashboardComponent }   from './components/dashboard/dashboard.component';
import { LoginComponent }       from './components/login/login.component';
import { AuthGuard }            from './guards/auth.guard';

const routes: Routes = [
  { path: 'login',     component: LoginComponent },
  { path: 'kanban',    component: KanbanBoardComponent, canActivate: [AuthGuard] },
  { path: 'list',      component: ListViewComponent,    canActivate: [AuthGuard] },
  { path: 'dashboard', component: DashboardComponent,   canActivate: [AuthGuard] },
  { path: '',          redirectTo: 'kanban', pathMatch: 'full' },
  { path: '**',        redirectTo: 'kanban' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
