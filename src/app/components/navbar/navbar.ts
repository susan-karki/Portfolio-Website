
// import { Component, Renderer2, inject } from '@angular/core';
// import { DOCUMENT } from '@angular/common';

// @Component({
//   selector: 'app-navbar',
//   standalone: true,
//   templateUrl: './navbar.html',
//   styleUrl: './navbar.css'
// })
// export class NavbarComponent {

//   private readonly renderer = inject(Renderer2);
//   private readonly document = inject(DOCUMENT);

//   isMenuOpen = false;
//   isDarkTheme = false;

//   navLinks = [
//     { label: 'Home', id: 'home' },
//     { label: 'About', id: 'about' },
//     { label: 'Skills', id: 'skills' },
//     { label: 'Projects', id: 'projects' },
//     { label: 'Experience', id: 'experience' },
//     { label: 'Education', id: 'education' }
//   ];

//   toggleMenu(): void {
//     this.isMenuOpen = !this.isMenuOpen;
//   }

//   closeMenu(): void {
//     this.isMenuOpen = false;
//   }

//   toggleTheme(): void {
//     this.isDarkTheme = !this.isDarkTheme;

//     if (this.isDarkTheme) {
//       this.renderer.addClass(this.document.body, 'dark-theme');
//     } else {
//       this.renderer.removeClass(this.document.body, 'dark-theme');
//     }
//   }
// }





import { Component, OnInit, Renderer2, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent implements OnInit {

  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);

  isMenuOpen = false;
  isDarkTheme = true;

  navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about' },
    { label: 'Skills', id: 'skills' },
    { label: 'Projects', id: 'projects' },
    { label: 'Experience', id: 'experience' },
    { label: 'Education', id: 'education' }
  ];

  ngOnInit(): void {
    this.renderer.addClass(this.document.body, 'dark-theme');
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;

    if (this.isDarkTheme) {
      this.renderer.addClass(this.document.body, 'dark-theme');
    } else {
      this.renderer.removeClass(this.document.body, 'dark-theme');
    }
  }
}
