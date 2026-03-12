import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { AuditLog } from '../../models/employee.models';

@Component({
  selector: 'app-audit-history',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="audit-container">
      <div class="header">
        <h2>Audit History</h2>
        <button class="btn-secondary" routerLink="/employees">Back to List</button>
      </div>

      <div *ngFor="let log of logs()" class="log-card">
        <div class="log-header">
          <span class="action-badge" [ngClass]="log.action.toLowerCase()">{{ log.action }}</span>
          <span class="timestamp">{{ log.timestamp | date:'medium' }}</span>
        </div>
        
        <div class="log-body">
          <div *ngIf="log.action === 'Update'" class="changes">
            <table>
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
                  <td class="old">{{ change.old }}</td>
                  <td class="new">{{ change.new }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div *ngIf="log.action === 'Create'" class="details">
            <p>Record was initialized with the following values:</p>
            <pre>{{ log.newValues | json }}</pre>
          </div>

          <div *ngIf="log.action === 'Delete'" class="details">
            <p>Record was soft-deleted.</p>
          </div>
        </div>
      </div>

      <div *ngIf="logs().length === 0" class="no-data">
        No audit logs found for this employee.
      </div>
    </div>
  `,
  styles: [`
    .audit-container { padding: 1rem; max-width: 900px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .log-card { background: white; border: 1px solid #eee; border-radius: 8px; margin-bottom: 1.5rem; overflow: hidden; }
    .log-header { padding: 0.75rem 1rem; background: #f8f9fa; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
    .log-body { padding: 1rem; }
    .action-badge { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: bold; text-transform: uppercase; }
    .action-badge.create { background: #d4edda; color: #155724; }
    .action-badge.update { background: #fff3cd; color: #856404; }
    .action-badge.delete { background: #f8d7da; color: #721c24; }
    .timestamp { color: #6c757d; font-size: 0.875rem; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { padding: 0.5rem; text-align: left; border-bottom: 1px solid #f0f0f0; }
    th { color: #666; }
    .old { color: #dc3545; text-decoration: line-through; }
    .new { color: #28a745; font-weight: bold; }
    pre { background: #f1f1f1; padding: 0.5rem; border-radius: 4px; font-size: 0.8rem; }
    .no-data { text-align: center; color: #6c757d; padding: 3rem; }
    .btn-secondary { background: #6c757d; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
  `]
})
export class AuditHistoryComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private route = inject(ActivatedRoute);

  logs = signal<AuditLog[]>([]);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.employeeService.getAuditLogs(id).subscribe(data => this.logs.set(data));
    }
  }

  parseChanges(log: AuditLog): any[] {
    if (!log.oldValues || !log.newValues) return [];
    
    const oldObj = JSON.parse(log.oldValues);
    const newObj = JSON.parse(log.newValues);
    const changes = [];

    for (const key in newObj) {
      if (oldObj[key] !== newObj[key]) {
        changes.push({
          field: key,
          old: oldObj[key],
          new: newObj[key]
        });
      }
    }
    return changes;
  }
}
