import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { HttpmethodsService } from 'src/app/share-services/httpMethodService/httpmethods.service';
import { TYPE } from 'src/app/shared/AllModel';
import swal from 'sweetalert2';
import { finalize } from 'rxjs/operators';
import { trigger, transition, style, animate } from '@angular/animations';
import { Observable } from 'rxjs';
@Component({
  selector: 'app-student-home',
  templateUrl: './student-home.component.html',
  styleUrls: ['./student-home.component.scss'],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('0.3s ease-in', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('0.3s ease-out', style({ opacity: 0 }))
      ])
    ])
  ]
})
export class StudentHomeComponent {
  route = inject(Router)
  http = inject(HttpmethodsService)
  examByStudent: any[] = [];
  loading: boolean = false; // Loading state
  emptyErr: boolean = false; // Loading state
  errorMsg: boolean = false;
  typeIcon = TYPE.SUCCESS;
  constructor(private toastr: ToastrService) { }

  ngOnInit(): void {
    this.fetchExams();
  }
  failed: Record<string, boolean> = {};
  lastExam = localStorage.getItem('ec.lastExam') || '';

  get firstName(): string {
    const n = (sessionStorage.getItem('userFullName') || '').trim();
    return n && n !== 'null' ? n.split(/\s+/)[0] : 'there';
  }

  get greeting(): string {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }

  initials(name: string): string {
    return (name || '?').replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  }

  routToBoardDash(board: any) {
    try { localStorage.setItem('ec.lastExam', board.entranceExamName); } catch { /* ignore */ }
    sessionStorage.setItem('entranceExamIdOfStudent', board.entranceExamId);
    this.route.navigateByUrl(`student/${board.entranceExamName}/dashboard`)
  }

  getExamsByStudent(): Observable<any> {
    const studentID = sessionStorage.getItem('studentId');
    return this.http.getRequest(`api/auth/studententranceexams/${studentID}`);
  }


  fetchExams(): void {
    this.loading = true;
    this.errorMsg = false;
    this.emptyErr = false;

    this.getExamsByStudent() // Make sure this service method internally uses studentId
      .pipe(
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe(
        (response: any) => {
          if (response && response.length > 0) {
            this.examByStudent = response;
            console.log('examByStudent', this.examByStudent);

          } else {
            this.examByStudent = [];
            this.emptyErr = true;
          }
        },
        (error) => {
          console.error('Error fetching exams:', error);
          this.errorMsg = true;
          this.toastr.error('Failed to load exams. Please try again later.', 'Error');
        }
      );
  }


  getUserName(): string {
    const user = sessionStorage.getItem('userFullName');
    console.log({ user })
    if (user) {
      return user || 'User';
    }
    return 'User';
  }

  contactSupport(): void {
    // Implement contact support functionality
    this.toastr.info('Connecting to support...', 'Please wait');
    this.route.navigateByUrl(`student/Support/user-feedback`)
    // You can navigate to support page or open a modal
    // this.router.navigate(['/support']);
  }
  Logout() {
    swal
      .fire({
        title: 'You will be logged out?',
        text: "Using the back button will log you out. Are you sure you want to proceed?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085D6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, Log Out!',
      })
      .then((result) => {
        if (result.isConfirmed) {
          this.http.logout()
        }
      });
  }
  goBack(): void {
    // this.route.navigateByUrl(`student/Support/student-feedback-managment`)

    // this.route.navigate(['/dashboard']);



  }

  refreshExams(): void {
    this.fetchExams();
  }
}
