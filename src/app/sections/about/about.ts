
import {
  AfterViewInit,
  Component,
  OnDestroy,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;

  private readonly semesterReferenceDate = new Date(2026, 11, 9);
  private readonly referenceSemester = 6;

  get currentSemester(): number {
    const today = new Date();
    const reference = this.semesterReferenceDate;

    let elapsedMonths =
      (today.getFullYear() - reference.getFullYear()) * 12 +
      today.getMonth() -
      reference.getMonth();

    if (today.getDate() < reference.getDate()) {
      elapsedMonths--;
    }

    if (elapsedMonths < 0) {
      return this.referenceSemester;
    }

    return this.referenceSemester + Math.floor(elapsedMonths / 6);
  }

  get semesterDisplay(): string {
    return String(this.currentSemester).padStart(2, '0');
  }

  highlights = [
    {
      title: 'Frontend development',
      description: 'Creating responsive, accessible interfaces with attention to layout, detail and the way people interact with an application.',
      technologies: 'Angular / TypeScript / HTML / CSS'
    },
    {
      title: 'Backend development',
      description: 'Developing APIs, application logic and structured services that keep software reliable and maintainable.',
      technologies: 'C# / ASP.NET Core / Web API'
    },
    {
      title: 'Database development',
      description: 'Working with relational data, entity relationships and persistence to support real application requirements.',
      technologies: 'SQL Server / Entity Framework Core'
    }
  ];

  principles = [
    {
      title: 'Understand before building',
      description: 'I like to understand the actual problem first, then work towards a solution that makes sense.'
    },
    {
      title: 'Build the whole picture',
      description: 'I consider how the interface, API and database work together instead of treating each part separately.'
    },
    {
      title: 'Keep getting better',
      description: 'Every project is a chance to learn something new, improve my approach and write better software.'
    }
  ];

  technologies = [
    'Angular',
    'TypeScript',
    'C#',
    'ASP.NET Core',
    'SQL Server',
    'Entity Framework Core',
    'HTML5',
    'CSS3'
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const elements = this.document.querySelectorAll<HTMLElement>(
      '#about .reveal'
    );

    if (!('IntersectionObserver' in window)) {
      elements.forEach(element => element.classList.add('is-visible'));
      return;
    }

    this.observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -45px 0px'
      }
    );

    elements.forEach(element => this.observer?.observe(element));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
