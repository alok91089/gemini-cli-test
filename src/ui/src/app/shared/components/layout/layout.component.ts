import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  template: `
    <header>
      <h1>Employee Management</h1>
      <nav *ngIf="authService.isAuthenticated()">
        <a routerLink="/employees">Employees</a>
        <button (click)="logout()">Logout</button>
      </nav>
    </header>
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    header { background: #333; color: white; padding: 1rem; display: flex; justify-content: space-between; align-items: center; }
    nav a { color: white; margin-right: 1rem; text-decoration: none; }
    main { padding: 2rem; }
  `]
})
export class LayoutComponent {
  authService = inject(AuthService);

  logout() {
    this.authService.logout().subscribe();
  }
}
