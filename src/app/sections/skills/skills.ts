
import {
  AfterViewInit,
  Component,
  OnDestroy,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-skills',
  standalone: true,
  templateUrl: './skills.html',
  styleUrl: './skills.css'
})
export class SkillsComponent implements AfterViewInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;

  skillGroups = [
    {
      number: '01',
      category: 'FRONTEND DEVELOPMENT',
      title: 'Building the experience.',
      description:
        'Creating responsive user interfaces and structured frontend applications with modern web technologies.',
      technologies: [
        'Angular',
        'TypeScript',
        'JavaScript',
        'HTML5',
        'CSS3',
        'Responsive Design'
      ],
      featured: 'ANGULAR / TYPESCRIPT'
    },
    {
      number: '02',
      category: 'BACKEND DEVELOPMENT',
      title: 'Making things work.',
      description:
        'Developing server-side functionality, application logic and APIs for connected web applications.',
      technologies: [
        'C#',
        'ASP.NET Core',
        'ASP.NET Core Web API',
        'REST APIs',
        'Entity Framework Core'
      ],
      featured: 'C# / ASP.NET CORE'
    },
    {
      number: '03',
      category: 'DATABASE',
      title: 'Working with data.',
      description:
        'Designing and interacting with relational databases to store, retrieve and manage application data.',
      technologies: [
        'SQL Server',
        'SQL',
        'Database Design',
        'Entity Framework Core'
      ],
      featured: 'SQL SERVER'
    },
    {
      number: '04',
      category: 'DEVELOPMENT FUNDAMENTALS',
      title: 'The foundation matters.',
      description:
        'Applying practical development principles to keep applications organized, understandable and maintainable.',
      technologies: [
        'Object-Oriented Programming',
        'Problem Solving',
        'Git',
        'Debugging',
        'API Integration'
      ],
      featured: 'CORE DEVELOPMENT'
    }
  ];

  workflow = [
    'Understand the requirement',
    'Plan the structure',
    'Build the solution',
    'Test and improve'
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const elements = this.document.querySelectorAll<HTMLElement>(
      '#skills .reveal'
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
        rootMargin: '0px 0px -40px 0px'
      }
    );

    elements.forEach(element => this.observer?.observe(element));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
