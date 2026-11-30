import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { EcIconComponent } from './ec-icon.component';
import { EcShellComponent } from './ec-shell.component';

/** Shared v2 UI pieces: icons and the app shell (sidebar, top bar, page search). */
@NgModule({
  declarations: [EcIconComponent, EcShellComponent],
  imports: [CommonModule, FormsModule, RouterModule],
  exports: [EcIconComponent, EcShellComponent],
})
export class UiModule {}
