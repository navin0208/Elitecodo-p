import { Component, HostListener, Input, OnInit, ViewEncapsulation } from '@angular/core';

export type EcRole = 'student' | 'teacher' | 'parent' | 'institute' | 'admin' | 'superadmin';

export interface EcRoleInfo {
  id: EcRole;
  label: string;
  route: string;
  signup?: string;
  signupLabel?: string;
  blurb: string;
}

export const EC_ROLES: EcRoleInfo[] = [
  { id: 'student', label: 'Student', route: '/auth/Student-Login', signup: '/auth/pricing', signupLabel: 'Create a student account', blurb: 'Practise tests, question bank and your results' },
  { id: 'teacher', label: 'Teacher', route: '/auth/Teacher-Login', signup: '/auth/teacher-pricing', signupLabel: 'Sign up as a teacher', blurb: 'Set tests, add questions, follow your students' },
  { id: 'parent', label: 'Parent', route: '/auth/Parent-Login', blurb: 'Report card, practice and teacher feedback' },
  { id: 'institute', label: 'Institute', route: '/auth/Institution-Login', signup: '/auth/institution-pricing', signupLabel: 'Register your institute', blurb: 'Teachers, students and reports for your centre' },
  { id: 'admin', label: 'Admin', route: '/auth/Admin-Login', blurb: 'Manage institutions, teachers and students' },
];

export const EC_SUPER_ADMIN: EcRoleInfo = {
  id: 'superadmin', label: 'Super admin', route: '/auth/Super-Admin-Login', blurb: 'Syllabus, questions and every account',
};

/** Split sign-in layout used by every role's login page. */
@Component({
  selector: 'ec-auth-layout',
  templateUrl: './ec-auth-layout.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class EcAuthLayoutComponent implements OnInit {
  @Input() role: EcRole = 'student';

  roles = EC_ROLES;
  capsLock = false;
  /** 4×4 answer bubbles for the little badge next to the heading */
  badge = [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1].map(Boolean);
  year = new Date().getFullYear();

  get info(): EcRoleInfo {
    return this.role === 'superadmin' ? EC_SUPER_ADMIN : EC_ROLES.find((r) => r.id === this.role) || EC_ROLES[0];
  }

  ngOnInit(): void {}

  /** Remember the role once someone actually tries to sign in with it. */
  @HostListener('submit')
  onSubmit(): void {
    try {
      localStorage.setItem('ec.lastRole', this.role);
    } catch {
      /* ignore */
    }
  }

  @HostListener('keydown', ['$event'])
  @HostListener('keyup', ['$event'])
  onKey(ev: KeyboardEvent): void {
    if (typeof ev.getModifierState === 'function') this.capsLock = ev.getModifierState('CapsLock');
  }
}
