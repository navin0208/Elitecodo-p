import { Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { LogoutService } from 'src/app/share-services/logout.service';
import { EcNavSection } from 'src/app/ui/ec-nav';
import { confirmLogout } from 'src/app/ui/ec-confirm';

@Component({
  selector: 'app-parent-panel',
  templateUrl: './parent-panel.component.html',
  styleUrls: ['./parent-panel.component.css'],
})
export class ParentPanelComponent {
  router = inject(Router);
  location = inject(Location);
  logoutService = inject(LogoutService);

  showBack = false;
  session = {
    name: sessionStorage.getItem('userFullName') || '',
    className: sessionStorage.getItem('className'),
    logo: sessionStorage.getItem('adminlogoImage'),
    avatar: sessionStorage.getItem('adminprofilePicture'),
    watermark: sessionStorage.getItem('adminwatermarkImage'),
  };

  nav: EcNavSection[] = [
    { items: [{ label: 'Overview', icon: 'home', link: '/parent/parent_home', exact: true }] },
    {
      label: 'Your child',
      items: [
        { label: 'Report card', icon: 'award', link: '/parent/parent_home/report-card', keywords: 'marks grades' },
        { label: 'Practice tests', icon: 'clipboard', link: '/parent/parent_home/practice-tests' },
        { label: 'Performance', icon: 'chart', link: '/parent/parent_home/performance', keywords: 'progress' },
        { label: 'Teacher feedback', icon: 'message', link: '/parent/parent_home/teacher-feedback' },
        { label: 'Profile', icon: 'user', link: '/parent/parent_home/profile-completnes', keywords: 'profile completeness' },
      ],
    },
    { items: [{ label: 'Notifications', icon: 'bell', link: '/parent/notification' }] },
  ];

  constructor() {
    this.update();
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.update());
  }

  private update(): void {
    this.showBack = !/\/parent_home$/.test(this.router.url.split('?')[0]);
  }

  get brandName(): string {
    const c = this.session.className;
    return c && c !== 'null' && !/^\d+$/.test(c.trim()) ? c : 'EliteCodo';
  }

  get logo(): string | null {
    const l = this.session.logo;
    return l && l !== 'null' ? l : 'assets/images/elitecodo.png';
  }

  get watermark(): string | null {
    const w = this.session.watermark;
    return w && w !== 'null' ? w : null;
  }

  goBack(): void {
    this.location.back();
  }

  openNotifications(): void {
    this.router.navigate(['/parent/notification']);
  }

  async logout(): Promise<void> {
    if (await confirmLogout()) this.logoutService.logWithSession();
  }
}
