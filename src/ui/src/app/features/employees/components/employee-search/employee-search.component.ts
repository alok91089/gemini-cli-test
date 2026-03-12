import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.models';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-employee-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="search-container">
      <div class="header">
        <h2>Employees</h2>
        <button *ngIf="canCreate()" class="btn-primary" routerLink="new">Add Employee</button>
      </div>

      <div class="search-bar">
        <input type="text" [formControl]="searchControl" placeholder="Search by name...">
      </div>

      <table class="employee-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>DOB</th>
            <th>Gender</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let emp of employees()">
            <td>{{ emp.firstName }} {{ emp.lastName }}</td>
            <td>{{ emp.dob | date }}</td>
            <td>{{ emp.gender }}</td>
            <td class="actions">
              <button *ngIf="canEdit()" class="btn-sm" [routerLink]="[emp.id, 'edit']">Edit</button>
              <button *ngIf="canViewAudit()" class="btn-sm btn-info" [routerLink]="[emp.id, 'audit']">Audit</button>
              <button *ngIf="canEdit()" class="btn-sm btn-danger" (click)="onDelete(emp.id!)">Delete</button>
            </td>
          </tr>
          <tr *ngIf="employees().length === 0">
            <td colspan="4" class="no-data">No employees found.</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .search-container { padding: 1rem; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .search-bar { margin-bottom: 1.5rem; }
    .search-bar input { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px; font-size: 1rem; }
    .employee-table { width: 100%; border-collapse: collapse; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .employee-table th, .employee-table td { padding: 1rem; border-bottom: 1px solid #eee; text-align: left; }
    .employee-table th { background: #f8f9fa; font-weight: 600; }
    .actions { display: flex; gap: 0.5rem; }
    .btn-primary { background: #007bff; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
    .btn-sm { padding: 0.25rem 0.5rem; font-size: 0.875rem; cursor: pointer; border-radius: 3px; border: 1px solid #ddd; }
    .btn-info { background: #17a2b8; color: white; border: none; }
    .btn-danger { background: #dc3545; color: white; border: none; }
    .no-data { text-align: center; color: #6c757d; padding: 2rem !important; }
  `]
})
export class EmployeeSearchComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private authService = inject(AuthService);
  private router = inject(Router);

  searchControl = new FormControl('');
  employees = signal<Employee[]>([]);

  ngOnInit(): void {
    // Initial search
    this.employeeService.searchEmployees().subscribe(data => this.employees.set(data));

    // Reactive search
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => this.employeeService.searchEmployees(value || ''))
    ).subscribe(data => this.employees.set(data));
  }

  canCreate(): boolean {
    return this.authService.hasPermission('employee:create');
  }

  canEdit(): boolean {
    return this.authService.hasPermission('employee:update');
  }

  canViewAudit(): boolean {
    return this.authService.hasPermission('audit:view');
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.employeeService.deleteEmployee(id).subscribe(() => {
        this.employees.update(current => current.filter(e => e.id !== id));
      });
    }
  }
}
