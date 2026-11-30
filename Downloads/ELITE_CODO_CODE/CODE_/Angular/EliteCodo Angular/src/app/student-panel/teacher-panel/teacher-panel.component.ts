import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { LogoutService } from 'src/app/share-services/logout.service';
import { EcNavSection, EcShellContext } from 'src/app/ui/ec-nav';
import { confirmLogout } from 'src/app/ui/ec-confirm';

const NOT_BOARDS = ['student_home', 'notification', 'Notification'];

@Component({
  selector: 'app-teacher-panel',
  templateUrl: './teacher-panel.component.html',
  styleUrls: ['./teacher-panel.component.css'],
})
export class TeacherPanelComponent implements OnInit, OnDestroy {
  logoutService = inject(LogoutService);
  router = inject(Router);
  location = inject(Location);

  nav: EcNavSection[] = [];
  context: EcShellContext | null = null;
  showBack = false;
  bare = false;
  session = {
    name: sessionStorage.getItem('userFullName') || '',
    className: sessionStorage.getItem('className'),
    logo: sessionStorage.getItem('adminlogoImage'),
    avatar: sessionStorage.getItem('adminprofilePicture'),
    watermark: sessionStorage.getItem('adminwatermarkImage'),
  };
  private sub?: Subscription;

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

  ngOnInit(): void {
    this.build();
    this.sub = this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.build());
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private currentBoard(): string | null {
    const seg = this.router.url.split('?')[0].split('/').filter(Boolean);
    if (seg[0] === 'student' && seg[1] && !NOT_BOARDS.includes(seg[1])) {
      const board = decodeURIComponent(seg[1]);
      sessionStorage.setItem('ec.studentBoard', board);
      return board;
    }
    return sessionStorage.getItem('ec.studentBoard');
  }

  private build(): void {
    const url = this.router.url.split('?')[0];
    this.bare = /\/exam-portal$/.test(url);
    const board = this.currentBoard();
    this.showBack = !/\/(student_home|dashboard)$/.test(url);
    const home = { label: 'My exams', icon: 'cap', link: '/student/student_home', keywords: 'boards change exam' };
    const notes = { label: 'Notifications', icon: 'bell', link: '/student/notification' };
    if (!board) {
      this.nav = [{ items: [home, notes] }];
      this.context = null;
      return;
    }
    const b = `/student/${encodeURIComponent(board)}`;
    this.nav = [
      { items: [{ label: 'Dashboard', icon: 'home', link: `${b}/dashboard`, exact: true }] },
      {
        label: 'Practice',
        items: [
          { label: 'Create a test', icon: 'plus', link: `${b}/test`, keywords: 'mock practice new test' },
          { label: 'Join a test', icon: 'play', link: `${b}/join-test`, keywords: 'scheduled exam' },
          { label: 'Question bank', icon: 'database', link: `${b}/question-bank` },
          {
            label: 'Important questions',
            icon: 'star',
            link: `${b}/important-questions`,
            queryParams: { studentId: sessionStorage.getItem('studentId') },
          },
        ],
      },
      { label: 'Learn', items: [{ label: 'Study resources', icon: 'book', link: `${b}/study_resources`, keywords: 'notes pdf material' }] },
      { label: 'Progress', items: [{ label: 'Results', icon: 'trophy', link: `${b}/exam-marks-distribution`, keywords: 'marks score report' }] },
      {
        label: 'Help',
        items: [
          { label: 'Messages', icon: 'message', link: `${b}/communication`, keywords: 'communication teacher chat' },
          { label: 'Feedback', icon: 'flag', link: `${b}/student-feedback-managment` },
          notes,
        ],
      },
    ];
    this.context = { label: 'Preparing for', value: board, actionLabel: 'Change exam', actionLink: '/student/student_home' };
  }

  goBack(): void {
    // From exam pages go to the dashboard: "back" would land on the finished exam.
    const match = this.router.url.match(/^\/student\/([^\/?#]+)\/(exam-completion|exam-portal)/);
    if (match) {
      this.router.navigateByUrl(`student/${match[1]}/dashboard`);
      return;
    }
    this.location.back();
  }

  openNotifications(): void {
    this.router.navigate(['/student/notification']);
  }

  async logout(): Promise<void> {
    if (await confirmLogout()) this.logoutService.logWithSession();
  }
}
