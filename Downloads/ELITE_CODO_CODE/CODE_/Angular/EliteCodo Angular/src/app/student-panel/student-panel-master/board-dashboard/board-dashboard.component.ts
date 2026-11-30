import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpmethodsService } from 'src/app/share-services/httpMethodService/httpmethods.service';

interface Shortcut {
  title: string;
  description: string;
  icon: string;
  route: string;
  query?: Record<string, any>;
}

interface ResultRow {
  name: string;
  type: string;
  date: string;
  percentage: number;
  obtained: number;
  total: number;
  status: string;
}

@Component({
  selector: 'app-board-dashboard',
  templateUrl: './board-dashboard.component.html',
  styleUrls: ['./board-dashboard.component.scss'],
})
export class BoardDashboardComponent implements OnInit {
  router = inject(Router);
  activateROut = inject(ActivatedRoute);
  http = inject(HttpmethodsService);

  board = '';
  loading = true;
  results: ResultRow[] = [];
  upcoming: any[] = [];
  stats = { taken: 0, average: 0, best: 0, passed: 0 };

  practice: Shortcut[] = [
    { title: 'Question bank', description: 'Every approved question for this exam', icon: 'database', route: 'question-bank' },
    { title: 'Important questions', description: 'Questions your teachers marked', icon: 'star', route: 'important-questions' },
    { title: 'Study resources', description: 'Notes, PDFs and videos', icon: 'book', route: 'study_resources' },
  ];
  help: Shortcut[] = [
    { title: 'All results', description: 'Marks by test and subject', icon: 'trophy', route: 'exam-marks-distribution' },
    { title: 'Messages', description: 'Talk to your teachers', icon: 'message', route: 'communication' },
    { title: 'Feedback', description: 'Tell us what to fix', icon: 'flag', route: 'student-feedback-managment' },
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
    this.important();
    this.load();
  }

  private important(): void {
    this.practice[1].query = { studentId: sessionStorage.getItem('studentId') };
  }

  private load(): void {
    const id = sessionStorage.getItem('studentId');
    if (!id) {
      this.loading = false;
      return;
    }
    let pending = 2;
    const done = () => {
      pending -= 1;
      if (pending === 0) this.loading = false;
    };
    this.http.getRequest(`api/test/getAllTestResult/${id}`).subscribe({
      next: (res: any) => {
        const list: any[] = Array.isArray(res) ? res : [];
        const rows: ResultRow[] = list.map((r) => ({
          name: r.name || 'Untitled test',
          type: this.typeLabel(r.semester),
          date: r.date,
          percentage: Math.round(Number(r.percentage) || 0),
          obtained: r.obtainedMarks ?? 0,
          total: r.totalMarks ?? 0,
          status: r.status || '',
        }));
        rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        this.results = rows;
        const pct = rows.map((r) => r.percentage);
        this.stats = {
          taken: rows.length,
          average: pct.length ? Math.round(pct.reduce((a, b) => a + b, 0) / pct.length) : 0,
          best: pct.length ? Math.max(...pct) : 0,
          passed: rows.filter((r) => /pass/i.test(r.status)).length,
        };
        done();
      },
      error: () => done(),
    });
    this.http.getRequest(`api/test/getStudentIdWiseTests/${id}`).subscribe({
      next: (res: any) => {
        const list: any[] = Array.isArray(res) ? res : [];
        this.upcoming = list.filter((t) => !/ended|completed|expired/i.test(t.status || ''));
        done();
      },
      error: () => done(),
    });
  }

  typeLabel(t: string): string {
    if (!t) return 'Test';
    return t.replace(/^Create\s+/i, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  tone(r: ResultRow): string {
    if (/fail/i.test(r.status)) return 'danger';
    if (/pass/i.test(r.status)) return 'success';
    if (r.percentage >= 75) return 'success';
    if (r.percentage >= 40) return 'warning';
    return 'danger';
  }

  go(route: string, query?: Record<string, any>): void {
    this.router.navigate([`/student/${this.board}/${route}`], { queryParams: query });
  }
}
