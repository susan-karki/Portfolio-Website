
import {
  AfterViewInit,
  Component,
  DOCUMENT,
  Inject,
  OnDestroy,
  PLATFORM_ID
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [],
  templateUrl: './experience.html',
  styleUrl: './experience.css'
})
export class ExperienceComponent implements AfterViewInit, OnDestroy {
  private observer?: IntersectionObserver;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject(DOCUMENT) private document: Document
  ) {}

  readonly company = {
    name: 'Danphe Health',
    role: 'Full Stack Developer Intern',
    experience: '1+',
    period: 'Present',
    location: 'Nepal',
    website: 'https://danphehealth.com/'
  };

  readonly technologies = [
    'Angular',
    'TypeScript',
    'JavaScript',
    'HTML5',
    'CSS3',
    'C#',
    'ASP.NET Core',
    '.NET',
    'Entity Framework Core',
    'SQL Server',
    'REST APIs',
    'Git'
  ];

  readonly experienceAreas = [
    {
      number: '01',
      title: 'Frontend Development',
      description:
        'Building and improving application interfaces with Angular, TypeScript, HTML, and CSS, with attention to usability and responsive layouts.',
      technologies: ['Angular', 'TypeScript', 'HTML', 'CSS'],
      icon: 'frontend'
    },
    {
      number: '02',
      title: 'Backend Development',
      description:
        'Working with C# and ASP.NET Core to develop API functionality, implement application logic, and support existing software systems.',
      technologies: ['C#', 'ASP.NET Core', 'REST APIs'],
      icon: 'backend'
    },
    {
      number: '03',
      title: 'Database Development',
      description:
        'Working with relational databases, Entity Framework Core, SQL queries, and application data management.',
      technologies: ['SQL Server', 'EF Core', 'SQL'],
      icon: 'database'
    },
    {
      number: '04',
      title: 'Debugging & Improvements',
      description:
        'Investigating bugs, improving existing features, fixing UI issues, and contributing to the ongoing development of healthcare applications.',
      technologies: ['Debugging', 'Problem Solving', 'Maintenance'],
      icon: 'debug'
    }
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const elements = this.document.querySelectorAll('.experience-reveal');

    this.observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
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
