import { Routes } from '@angular/router';
import { EmployeeSearchComponent } from './components/employee-search/employee-search.component';
import { EmployeeFormComponent } from './components/employee-form/employee-form.component';
import { AuditHistoryComponent } from './components/audit-history/audit-history.component';
import { permissionGuard } from '../../core/guards/permission.guard';

export const EMPLOYEE_ROUTES: Routes = [
  { 
    path: '', 
    component: EmployeeSearchComponent,
    canActivate: [permissionGuard],
    data: { permission: 'employee:read' }
  },
  { 
    path: 'new', 
    component: EmployeeFormComponent,
    canActivate: [permissionGuard],
    data: { permission: 'employee:create' }
  },
  { 
    path: ':id/edit', 
    component: EmployeeFormComponent,
    canActivate: [permissionGuard],
    data: { permission: 'employee:update' }
  },
  { 
    path: ':id/audit', 
    component: AuditHistoryComponent,
    canActivate: [permissionGuard],
    data: { permission: 'audit:view' }
  }
];
