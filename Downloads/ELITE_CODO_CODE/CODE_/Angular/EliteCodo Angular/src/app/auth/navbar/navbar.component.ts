import { Component } from '@angular/core';
import { EC_ROLES, EC_SUPER_ADMIN } from 'src/app/ui/ec-auth-layout.component';

/** Top bar for public pages (landing, plans, sign-up). */
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  get signInLink(): string {
    let last: string | null = null;
    try {
      last = localStorage.getItem('ec.lastRole');
    } catch {
      last = null;
    }
    const role = [...EC_ROLES, EC_SUPER_ADMIN].find((r) => r.id === last);
    return role ? role.route : '/auth/Student-Login';
  }
}
