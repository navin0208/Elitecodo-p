import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MainURL } from 'src/app/ConfigUrl/config';
import { HttpmethodsService } from 'src/app/share-services/httpMethodService/httpmethods.service';

@Component({
  selector: 'app-board-dashboard',
  templateUrl: './board-dashboard.component.html',
  styleUrls: ['./board-dashboard.component.scss'],
})
export class BoardDashboardComponent implements OnInit {
  route = inject(Router);
  activateROut = inject(ActivatedRoute);
  http = inject(HttpmethodsService);

  board = '';
  loading = true;
  counts = { totalTestCount: 0, completedTestCount: 0, upcomingTestCount: 0, studentCount: 0 };
  tests: any[] = [];
  students: any[] = [];
  now = Date.now();

  shortcuts = [
    { title: 'Upload content', text: 'Notes, PDFs and videos for this board', icon: 'upload', route: 'upload-content' },
    { title: 'Offline results', text: 'Enter marks for paper tests', icon: 'award', route: 'offline_test' },
    { title: 'Messages', text: 'Students and parents', icon: 'message', route: 'communication' },
    { title: 'Feedback', text: 'What students told you', icon: 'flag', route: 'teacher-feedback-managemnt' },
  ];

  get firstName(): string {
    const n = (sessionStorage.getItem('userFullName') || '').trim();
    return n && n !== 'null' ? n.split(/\s+/)[0] : 'there';
  }

  get greeting(): string {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }

  ngOnInit(): void {
    this.board = this.activateROut.snapshot.paramMap.get('name') || '';
    const id = Number(sessionStorage.getItem('teacherId'));
    if (!id) {
      this.loading = false;
      return;
    }
    let pending = 3;
    const done = () => (--pending === 0 ? (this.loading = false) : null);
    this.http.getRequest(`api/teacherReport/getTestDetailCount/${id}`).subscribe({
      next: (r: any) => {
        this.counts = { ...this.counts, ...(r || {}) };
        done();
      },
      error: () => done(),
    });
    this.http.getRequest(`api/test/getUserIdWiseTests/${id}`).subscribe({
      next: (r: any) => {
        const list: any[] = Array.isArray(r) ? r : [];
        this.tests = list.sort((a, b) => this.start(b) - this.start(a));
        done();
      },
      error: () => done(),
    });
    this.http.getRequest(`api/teacherReport/all-students?teacherId=${id}`).subscribe({
      next: (r: any) => {
        const list: any[] = Array.isArray(r) ? r : [];
        this.students = list.sort((a, b) => (a.average ?? 0) - (b.average ?? 0));
        done();
      },
      error: () => done(),
    });
  }

  start(t: any): number {
    if (!t?.testDate) return 0;
    const d = new Date(t.testDate);
    const [h, m] = String(t.startTime || '00:00').split(':').map(Number);
    d.setHours(h || 0, m || 0, 0, 0);
    return d.getTime();
  }

  end(t: any): number {
    if (!t?.testDate) return 0;
    const d = new Date(t.testDate);
    const [h, m] = String(t.endTime || '23:59').split(':').map(Number);
    d.setHours(h || 0, m || 0, 0, 0);
    return d.getTime();
  }

  state(t: any): 'live' | 'upcoming' | 'ended' {
    if (this.now > this.end(t)) return 'ended';
    if (this.now < this.start(t)) return 'upcoming';
    return 'live';
  }

  get next(): any | null {
    const soon = this.tests.filter((t) => this.state(t) !== 'ended').sort((a, b) => this.start(a) - this.start(b));
    return soon[0] || null;
  }

  typeLabel(t: string): string {
    if (!t) return 'Test';
    return t.replace(/^Create\s+/i, '').replace(/\s+Test$/i, '').replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  }

  go(path: string): void {
    this.route.navigateByUrl(`teacher/${this.board}/${path}`);
  }

  addQuestion(): void {
    const colour = (localStorage.getItem('backgroundColor') || '').replace('#', '') || 'default';
    const exam = sessionStorage.getItem('entranceExamIdOfTeacher');
    const teacher = sessionStorage.getItem('teacherId');
    const q =
      `adminprofilePicture=${encodeURIComponent(String(sessionStorage.getItem('adminprofilePicture')))}` +
      `&adminlogoImage=${encodeURIComponent(String(sessionStorage.getItem('adminlogoImage')))}` +
      `&userFullName=${encodeURIComponent(String(sessionStorage.getItem('userFullName')))}` +
      `&className=${encodeURIComponent(String(sessionStorage.getItem('className')))}`;
    sessionStorage.setItem('preventLogout', 'true');
    window.location.href = `${MainURL.ReactWeb}/create-question/${colour}/${exam}/${encodeURIComponent(this.board)}/${teacher}?${q}`;
  }
}
