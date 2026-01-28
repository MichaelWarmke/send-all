import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SendDialogComponent } from './send-dialog/send-dialog.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SendDialogComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'send-all-app';
}
