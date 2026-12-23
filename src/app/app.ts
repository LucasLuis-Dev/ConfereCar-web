import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PageShellComponent } from './shared/components/templates/page-shell/page-shell.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PageShellComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
