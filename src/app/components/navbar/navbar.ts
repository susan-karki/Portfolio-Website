import { Component, Renderer2, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { EyesComponent } from '../../../eyes';


@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [EyesComponent],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);
  
  isMenuOpen = false;
  isDarkTheme = false; // light first
  yank = false;
  private startY: number | null = null;

  navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about' },
    { label: 'Skills', id: 'skills' },
    { label: 'Projects', id: 'projects' },
    { label: 'Experience', id: 'experience' },
    { label: 'Education', id: 'education' }
  ];

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  pullRope(): void {
    this.yank = true;
    this.isDarkTheme = !this.isDarkTheme;

    if (this.isDarkTheme) {
      this.renderer.addClass(this.document.body, 'dark-theme');
    } else {
      this.renderer.removeClass(this.document.body, 'dark-theme');
    }
  }

  grab(event: PointerEvent): void {
    this.startY = event.clientY;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  drag(event: PointerEvent): void {
    if (this.startY === null) return;
    const pull = Math.min(Math.max(event.clientY - this.startY, 0), 90);
    (event.currentTarget as HTMLElement).style.setProperty('--pull', `${pull}px`);
  }

  release(event: PointerEvent): void {
    this.startY = null;
    (event.currentTarget as HTMLElement).style.setProperty('--pull', '0px');
  }
}