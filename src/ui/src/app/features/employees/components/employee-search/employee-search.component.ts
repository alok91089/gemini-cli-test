import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.models';
import { debounceTime, distinctUntilChanged, switchMap, tap, catchError, of } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-employee-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container">
      <div class="header">
        <h1>Employees</h1>
        <button *ngIf="canCreate()" class="btn btn-primary" routerLink="new">+ Add Employee</button>
      </div>

      <div class="card mb-4">
        <div class="search-bar">
          <input type="text" [formControl]="searchControl" placeholder="Search by name...">
        </div>
      </div>

      <div *ngIf="error()" class="alert alert-error">
        {{ error() }}
      </div>

      <div *ngIf="isLoading()" class="spinner"></div>

      <div *ngIf="!isLoading()" class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Date of Birth</th>
              <th>Gender</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let emp of employees()">
              <td class="font-medium">{{ emp.firstName }} {{ emp.lastName }}</td>
              <td>{{ emp.dob | date:'mediumDate' }}</td>
              <td>
                <span class="badge">{{ emp.gender }}</span>
              </td>
              <td class="actions">
                <button *ngIf="canEdit()" class="btn-icon" [routerLink]="[emp.id, 'edit']" title="Edit">
                   Edit
                </button>
                <button *ngIf="canViewAudit()" class="btn-icon info" [routerLink]="[emp.id, 'audit']" title="Audit Logs">
                   Audit
                </button>
                <button *ngIf="canEdit()" class="btn-icon danger" (click)="onDelete(emp.id!)" title="Delete">
                   Delete
                </button>
              </td>
            </tr>
            <tr *ngIf="employees().length === 0">
              <td colspan="4" class="no-data">
                <div class="empty-state">
                  <p>No employees found.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .container { max-width: 1000px; margin: 0 auto; padding: 1rem; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .card { background: white; padding: 1rem; border-radius: 0.5rem; border: 1px solid #e5e7eb; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    .search-bar input { width: 100%; padding: 0.625rem; border: 1px solid #d1d5db; border-radius: 0.375rem; font-size: 0.875rem; }
    .search-bar input:focus { outline: none; border-color: #4f46e5; ring: 2px solid #c7d2fe; }
    .font-medium { font-weight: 500; color: #111827; }
    .badge { display: inline-flex; padding: 0.125rem 0.625rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 500; background: #f3f4f6; color: #374151; }
    .actions { display: flex; gap: 0.5rem; justify-content: flex-end; }
    .btn-icon { background: white; border: 1px solid #e5e7eb; padding: 0.375rem 0.75rem; border-radius: 0.375rem; cursor: pointer; font-size: 0.75rem; font-weight: 500; transition: all 0.2s; }
    .btn-icon:hover { background: #f9fafb; border-color: #d1d5db; }
    .btn-icon.info { color: #2563eb; }
    .btn-icon.danger { color: #dc2626; }
    .no-data { text-align: center; color: #6b7280; padding: 3rem !important; }
    .empty-state { display: flex; flex-direction: column; align-items: center; }
    .mb-4 { margin-bottom: 1rem; }
  `]
})
export class EmployeeSearchComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private authService = inject(AuthService);
  
  searchControl = new FormControl('');
  employees = signal<Employee[]>([]);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadEmployees();

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.isLoading.set(true)),
      switchMap(value => this.employeeService.searchEmployees(value || '').pipe(
        catchError(err => {
          this.error.set('Failed to search employees.');
          return of([]);
        })
      )),
      tap(() => this.isLoading.set(false))
    ).subscribe(data => this.employees.set(data));
  }

  loadEmployees() {
    this.isLoading.set(true);
    this.error.set(null);
    this.employeeService.searchEmployees().pipe(
      catchError(err => {
        this.error.set('Failed to load employees.');
        this.isLoading.set(false);
        return of([]);
      })
    ).subscribe(data => {
      this.employees.set(data);
      this.isLoading.set(false);
    });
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
      this.employeeService.deleteEmployee(id).pipe(
        catchError(err => {
          this.error.set('Failed to delete employee.');
          return of(null);
        })
      ).subscribe((success) => {
        if (success !== null) {
          this.employees.update(current => current.filter(e => e.id !== id));
        }
      });
    }
  }
}
