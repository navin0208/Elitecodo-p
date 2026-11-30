import { Component, OnInit, inject } from '@angular/core';
import { HttpmethodsService } from '../share-services/httpMethodService/httpmethods.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  http = inject(HttpmethodsService);

  ngOnInit(): void {
    this.http.PageTitle('EliteCodo');
  }
}
