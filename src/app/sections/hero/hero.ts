import { Component } from '@angular/core';

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.html',
  styleUrl: './hero.css'
})
export class HeroComponent {
  lightImage = '/images/girl.png.png';
  darkImage = '/images/boy.png.png';

  private logos = 'https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/';

  technologies = [
    { name: 'Angular', icon: this.logos + 'angular/angular-original.svg' },
    { name: 'TypeScript', icon: this.logos + 'typescript/typescript-original.svg' },
    { name: 'C#', icon: this.logos + 'csharp/csharp-original.svg' },
    { name: 'ASP.NET Core', icon: this.logos + 'dotnetcore/dotnetcore-original.svg' },
    { name: 'SQL Server', icon: this.logos + 'microsoftsqlserver/microsoftsqlserver-original.svg' }
  ];

  sparks = Array.from({ length: 22 }, (_, i) => i);

  // if file is boy.png and not boy.png.png, try short name
  fixPath(event: Event) {
    const img = event.target as HTMLImageElement;
    if (img.src.endsWith('.png.png')) img.src = img.src.slice(0, -4);
  }

  tilt(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const el = event.currentTarget as HTMLElement;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(event.clientX - box.left) / box.width - 0.5}`);
    el.style.setProperty('--my', `${(event.clientY - box.top) / box.height - 0.5}`);
  }

  reset(event: PointerEvent) {
    const el = event.currentTarget as HTMLElement;
    el.style.setProperty('--mx', '0');
    el.style.setProperty('--my', '0');
  }
}