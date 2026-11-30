import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { MainURL } from 'src/app/ConfigUrl/config';
import { LogoutService } from 'src/app/share-services/logout.service';
import { EcNavSection, EcShellContext } from 'src/app/ui/ec-nav';
import { confirmLogout } from 'src/app/ui/ec-confirm';

const NOT_BOARDS = ['teacher_home', 'notification', 'Notification'];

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
    if (seg[0] === 'teacher' && seg[1] && !NOT_BOARDS.includes(seg[1])) {
      const board = decodeURIComponent(seg[1]);
      sessionStorage.setItem('ec.teacherBoard', board);
      return board;
    }
    return sessionStorage.getItem('ec.teacherBoard');
  }

  private portalLink(page: 'create-question' | 'question-list', board: string): string {
    const colour = (localStorage.getItem('backgroundColor') || '').replace('#', '') || 'default';
    const exam = sessionStorage.getItem('entranceExamIdOfTeacher');
    const teacher = sessionStorage.getItem('teacherId');
    const q =
      `adminprofilePicture=${encodeURIComponent(String(this.session.avatar))}` +
      `&adminlogoImage=${encodeURIComponent(String(this.session.logo))}` +
      `&userFullName=${encodeURIComponent(String(this.session.name))}` +
      `&className=${encodeURIComponent(String(this.session.className))}`;
    return `${MainURL.ReactWeb}/${page}/${colour}/${exam}/${encodeURIComponent(board)}/${teacher}?${q}`;
  }

  private build(): void {
    const url = this.router.url.split('?')[0];
    const board = this.currentBoard();
    this.showBack = !/\/(teacher_home|dashboard)$/.test(url);
    const home = { label: 'My boards', icon: 'cap', link: '/teacher/teacher_home', keywords: 'exam change board' };
    const notes = { label: 'Notifications', icon: 'bell', link: '/teacher/notification' };
    if (!board) {
      this.nav = [{ items: [home, notes] }];
      this.context = null;
      return;
    }
    const b = `/teacher/${encodeURIComponent(board)}`;
    this.nav = [
      { items: [{ label: 'Dashboard', icon: 'home', link: `${b}/dashboard`, exact: true }] },
      {
        label: 'Tests',
        items: [
          { label: 'Tests', icon: 'clipboard', link: `${b}/tests`, keywords: 'create schedule online test' },
          { label: 'Offline results', icon: 'award', link: `${b}/offline_test`, keywords: 'exam result marks offline' },
          { label: 'Reports', icon: 'chart', link: `${b}/Overall-Reports`, keywords: 'overall performance students' },
        ],
      },
      {
        label: 'Questions and content',
        items: [
          { label: 'Add a question', icon: 'plus', href: this.portalLink('create-question', board) },
          { label: 'Question list', icon: 'database', href: this.portalLink('question-list', board) },
          { label: 'Upload content', icon: 'upload', link: `${b}/upload-content`, keywords: 'study material pdf notes' },
        ],
      },
      {
        label: 'People',
        items: [
          { label: 'Students', icon: 'user-plus', link: `${b}/add-user`, keywords: 'add user student account' },
          { label: 'Messages', icon: 'message', link: `${b}/communication`, keywords: 'communication chat parents' },
          { label: 'Feedback', icon: 'flag', link: `${b}/teacher-feedback-managemnt` },
          notes,
        ],
      },
    ];
    this.context = { label: 'Board', value: board, actionLabel: 'Change board', actionLink: '/teacher/teacher_home' };
  }

  goBack(): void {
    this.location.back();
  }

  openNotifications(): void {
    this.router.navigate(['/teacher/notification']);
  }

  async logout(): Promise<void> {
    if (await confirmLogout()) this.logoutService.logWithSession();
  }
}
