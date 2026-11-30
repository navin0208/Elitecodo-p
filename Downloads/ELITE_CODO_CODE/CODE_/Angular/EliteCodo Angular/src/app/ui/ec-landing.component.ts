import { Component, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { EC_ROLES, EC_SUPER_ADMIN, EcRoleInfo } from './ec-auth-layout.component';

/** Public landing page. Also drawn, dimmed, behind the sign-in panel. */
@Component({
  selector: 'ec-landing',
  templateUrl: './ec-landing.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class EcLandingComponent {
  roles = EC_ROLES;
  superAdmin = EC_SUPER_ADMIN;
  pick = 'student';
  year = new Date().getFullYear();

  /** Filled bubble per row (0 = A … 3 = D) for the answer-sheet drawing. */
  omr = [1, 3, 0, 2, 1, 2, 3, 0, 2, 1];
  letters = ['A', 'B', 'C', 'D'];

  doors = [
    { id: 'student', no: '01', title: 'Student', text: 'Take tests, practise from the question bank, see your marks by chapter.' },
    { id: 'teacher', no: '02', title: 'Teacher', text: 'Build tests from the syllabus, add questions, follow your whole class.' },
    { id: 'parent', no: '03', title: 'Parent', text: 'Report card, practice history and what the teacher said.' },
    { id: 'institute', no: '04', title: 'Institute', text: 'Teachers, students and reports, under your own name and logo.' },
  ];

  constructor(private router: Router) {
    try {
      const last = localStorage.getItem('ec.lastRole');
      if (last && EC_ROLES.some((r) => r.id === last)) this.pick = last;
    } catch {
      /* ignore */
    }
  }

  route(id: string): string {
    return (this.roles.find((r) => r.id === id) || this.roles[0]).route;
  }

  get signIn(): EcRoleInfo {
    return this.roles.find((r) => r.id === this.pick) || this.roles[0];
  }

  go(): void {
    this.router.navigateByUrl(this.route(this.pick));
  }
}
