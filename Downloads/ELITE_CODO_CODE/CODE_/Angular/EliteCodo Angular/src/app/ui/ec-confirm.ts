import swal from 'sweetalert2';

/** Same log-out question on every panel. Resolves true when the person confirms. */
export function confirmLogout(): Promise<boolean> {
  return swal
    .fire({
      title: 'Log out of EliteCodo?',
      text: 'You will need your email and password to sign in again.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Log out',
      cancelButtonText: 'Stay signed in',
      reverseButtons: true,
      focusCancel: true,
    })
    .then((r) => !!r.isConfirmed);
}
