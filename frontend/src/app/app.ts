import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

export interface NavItem {
  label: string;
  path: string;
}

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly navItems: readonly NavItem[] = [
    { label: 'Cadastro de eventos', path: '/event/new' },
    { label: 'Cadastro de palestra', path: '/talks/new' },
    { label: 'Dashboard', path: '/dashboard' },
  ];
}
