import { Component } from '@angular/core';
@Component({
  selector: 'app-kanban-page',
  template: `<div class="page"><div class="page-header"><h1 class="page-title">Kanban board</h1><p class="page-sub">Drag tasks between columns — state-machine transitions enforced.</p></div><app-kanban-board></app-kanban-board></div>`,
  styles: [`.page{padding:28px 24px;max-width:1400px;margin:0 auto}.page-header{margin-bottom:22px}.page-title{margin:0;font-size:22px;font-weight:700;color:#0F172A}.page-sub{margin:4px 0 0;font-size:13px;color:#94A3B8}`]
})
export class KanbanPageComponent {}
