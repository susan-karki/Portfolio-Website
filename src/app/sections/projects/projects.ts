
import {
  AfterViewInit,
  Component,
  OnDestroy,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-projects',
  standalone: true,
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class ProjectsComponent implements AfterViewInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;

  projects = [
    {
      number: '01',
      category: 'FULL STACK WEB APPLICATION',
      status: 'IN DEVELOPMENT',
      name: 'Support Management System',
      shortName: 'SMS',
      description:
        'An internal support and project management platform designed to organize support requests, track bugs, manage requirements and coordinate development workflows.',
      technologies: [
        'Angular',
        'TypeScript',
        'ASP.NET Core',
        '.NET 10',
        'SQL Server',
        'Entity Framework Core'
      ],
      highlights: [
        'Role-based access and permissions',
        'Ticket management and workflow transitions',
        'Dynamic forms and field configuration',
        'Assignment, activity and attachment management'
      ],
      focus: 'END-TO-END APPLICATION DEVELOPMENT',
      featured: true
    },
    {
      number: '02',
      category: 'PERSONAL WEB PROJECT',
      status: 'IN DEVELOPMENT',
      name: 'Personal Portfolio',
      shortName: 'PORTFOLIO',
      description:
        'A personal portfolio built to present my development journey, technical skills, experience and projects through a responsive and interactive interface.',
      technologies: [
        'Angular',
        'TypeScript',
        'HTML',
        'CSS'
      ],
      highlights: [
        'Responsive one-page layout',
        'Light and dark themes',
        'Reusable standalone components'
      ],
      focus: 'FRONTEND DEVELOPMENT',
      featured: false
    },
    {
      number: '03',
      category: 'PLANNED FULL STACK PROJECT',
      status: 'PLANNING',
      name: 'AI Business Operations Assistant',
      shortName: 'AI OPS',
      description:
        'A planned business operations platform exploring AI-assisted invoice processing, document summaries and easier business data entry, alongside manual workflows.',
      technologies: [
        'Angular',
        'ASP.NET Core',
        'SQL Server',
        'AI Integration'
      ],
      highlights: [
        'Invoice and document summaries',
        'AI-assisted form completion',
        'Manual data entry and management'
      ],
      focus: 'AI-ASSISTED BUSINESS OPERATIONS',
      featured: false
    }
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const elements = this.document.querySelectorAll<HTMLElement>(
      '#projects .reveal'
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
