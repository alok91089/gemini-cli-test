import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { AuditLog } from '../../models/employee.models';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-audit-history',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container">
      <div class="header">
        <h1>Audit History</h1>
        <button class="btn btn-secondary" routerLink="/employees">Back to List</button>
      </div>

      <div *ngIf="isLoading()" class="spinner"></div>

      <div *ngIf="!isLoading()" class="audit-list">
        <div *ngFor="let log of logs()" class="log-card">
          <div class="log-header">
            <div class="log-meta">
              <span class="badge" [ngClass]="log.action.toLowerCase()">{{ log.action }}</span>
              <span class="entity-name">{{ log.entityName }}</span>
              <span class="user-id" [title]="'User: ' + log.userId">
                 User: {{ log.userId.substring(0, 8) }}...
              </span>
            </div>
            <span class="timestamp">{{ log.timestamp | date:'medium' }}</span>
          </div>
          
          <div class="log-body">
            <div *ngIf="log.action === 'Update'" class="changes">
              <table class="change-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Old Value</th>
                    <th>New Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let change of parseChanges(log)">
                    <td>{{ change.field }}</td>
                    <td class="old-val">{{ change.old }}</td>
                    <td class="new-val">{{ change.new }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div *ngIf="log.action === 'Create'" class="details">
              <p class="text-sm text-gray mb-2">Record initialized with:</p>
              <pre>{{ log.newValues | json }}</pre>
            </div>

            <div *ngIf="log.action === 'Delete'" class="details">
              <p class="text-danger font-medium">Record was soft-deleted.</p>
            </div>
          </div>
        </div>

        <div *ngIf="logs().length === 0" class="no-data-card">
          <p>No audit logs found for this employee.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container { max-width: 900px; margin: 0 auto; padding: 1rem; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .log-card { background: white; border: 1px solid #e5e7eb; border-radius: 0.5rem; margin-bottom: 1.5rem; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    .log-header { padding: 0.75rem 1.25rem; background: #f9fafb; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
    .log-meta { display: flex; align-items: center; gap: 0.75rem; }
    .log-body { padding: 1.25rem; }
    .badge { padding: 0.25rem 0.625rem; border-radius: 9999px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; }
    .badge.create { background: #ecfdf5; color: #065f46; }
    .badge.update { background: #fffbeb; color: #92400e; }
    .badge.delete { background: #fef2f2; color: #991b1b; }
    .entity-name { font-weight: 600; font-size: 0.875rem; color: #374151; }
    .user-id { font-size: 0.75rem; color: #6b7280; }
    .timestamp { color: #6b7280; font-size: 0.8125rem; }
    .change-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
    .change-table th { text-align: left; color: #6b7280; font-weight: 600; padding: 0.5rem; border-bottom: 1px solid #f3f4f6; }
    .change-table td { padding: 0.75rem 0.5rem; border-bottom: 1px solid #f3f4f6; }
    .old-val { color: #dc2626; text-decoration: line-through; opacity: 0.7; }
    .new-val { color: #059669; font-weight: 600; }
    pre { background: #f8fafc; padding: 1rem; border-radius: 0.375rem; font-size: 0.75rem; border: 1px solid #e2e8f0; max-height: 200px; overflow: auto; }
    .no-data-card { background: white; padding: 3rem; text-align: center; border-radius: 0.5rem; border: 1px dashed #d1d5db; color: #6b7280; }
    .text-sm { font-size: 0.875rem; }
    .text-gray { color: #6b7280; }
    .mb-2 { margin-bottom: 0.5rem; }
  `]
})
export class AuditHistoryComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private route = inject(ActivatedRoute);

  logs = signal<AuditLog[]>([]);
  isLoading = signal<boolean>(false);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isLoading.set(true);
      this.employeeService.getAuditLogs(id).pipe(
        catchError(err => {
          this.isLoading.set(false);
          return of([]);
        })
      ).subscribe(data => {
        this.logs.set(data);
        this.isLoading.set(false);
      });
    }
  }

  parseChanges(log: AuditLog): any[] {
    if (!log.oldValues || !log.newValues) return [];
    
    try {
      const oldObj = JSON.parse(log.oldValues);
      const newObj = JSON.parse(log.newValues);
      const changes = [];

      for (const key in newObj) {
        if (oldObj[key] !== newObj[key]) {
          changes.push({
            field: key,
            old: oldObj[key] === null ? 'null' : oldObj[key],
            new: newObj[key] === null ? 'null' : newObj[key]
          });
        }
      }
      return changes;
    } catch (e) {
      return [];
    }
  }
}
