import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  template: `
    <div class="layout">
      <header class="navbar">
        <div class="navbar-brand">
          <span class="logo-icon">E</span>
          <span class="logo-text">EMS <span>Pro</span></span>
        </div>
        
        <nav class="navbar-nav" *ngIf="authService.isAuthenticated()">
          <a routerLink="/employees" routerLinkActive="active">Employees</a>
        </nav>

        <div class="navbar-actions" *ngIf="authService.isAuthenticated()">
          <div class="user-info">
            <span class="user-email">{{ authService.currentUser()?.email }}</span>
            <span class="user-role">{{ authService.currentUser()?.role }}</span>
          </div>
          <button class="btn-logout" (click)="logout()">
            Logout
          </button>
        </div>
      </header>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
      
      <footer class="footer">
        <p>&copy; 2026 Employee Management System. All rights reserved.</p>
      </footer>
    </div>
  `,
  styles: [`
    .layout { display: flex; flex-direction: column; min-height: 100vh; }
    .navbar { background: white; border-bottom: 1px solid #e5e7eb; padding: 0.75rem 2rem; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 10; }
    .navbar-brand { display: flex; align-items: center; gap: 0.75rem; }
    .logo-icon { background: #4f46e5; color: white; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 8px; font-weight: 800; font-size: 1.25rem; }
    .logo-text { font-weight: 700; font-size: 1.125rem; color: #111827; }
    .logo-text span { color: #4f46e5; }
    .navbar-nav { margin-left: 3rem; flex: 1; display: flex; gap: 1.5rem; }
    .navbar-nav a { text-decoration: none; color: #6b7280; font-weight: 500; font-size: 0.875rem; padding: 0.5rem 0; border-bottom: 2px solid transparent; transition: all 0.2s; }
    .navbar-nav a:hover { color: #111827; }
    .navbar-nav a.active { color: #4f46e5; border-bottom-color: #4f46e5; }
    .navbar-actions { display: flex; align-items: center; gap: 1.5rem; }
    .user-info { display: flex; flex-direction: column; align-items: flex-end; }
    .user-email { font-size: 0.8125rem; font-weight: 600; color: #374151; }
    .user-role { font-size: 0.6875rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.025em; }
    .btn-logout { background: #fef2f2; color: #dc2626; border: 1px solid #fee2e2; padding: 0.375rem 0.875rem; border-radius: 0.375rem; font-size: 0.75rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
    .btn-logout:hover { background: #fee2e2; }
    .main-content { flex: 1; padding: 2rem; background: #f9fafb; }
    .footer { padding: 1.5rem; text-align: center; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 0.75rem; }
  `]
})
export class LayoutComponent {
  authService = inject(AuthService);

  logout() {
    this.authService.logout().subscribe();
  }
}
