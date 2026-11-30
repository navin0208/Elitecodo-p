import { Component, OnInit, inject } from '@angular/core';
import { HttpmethodsService } from '../share-services/httpMethodService/httpmethods.service';
import { EC_ROLES, EC_SUPER_ADMIN, EcRoleInfo } from '../ui/ec-auth-layout.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  http = inject(HttpmethodsService);

  roles = EC_ROLES;
  superAdmin = EC_SUPER_ADMIN;
  lastRole: string | null = null;
  year = new Date().getFullYear();
  icons: Record<string, string> = {
    student: 'cap',
    teacher: 'clipboard',
    parent: 'users',
    institute: 'building',
    admin: 'shield',
  };

  ngOnInit(): void {
    this.http.PageTitle('EliteCodo');
    try {
      this.lastRole = localStorage.getItem('ec.lastRole');
    } catch {
      this.lastRole = null;
    }
  }

  get primaryRole(): EcRoleInfo {
    return [...this.roles, this.superAdmin].find((r) => r.id === this.lastRole) || this.roles[0];
  }
}
