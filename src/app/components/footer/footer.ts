import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
  stars = Array.from({ length: 28 }, (_, i) => i);
  petals = Array.from({ length: 6 }, (_, i) => i);
}