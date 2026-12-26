import {
  AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;

  private readonly semesterReferenceDate = new Date(2026, 11, 9);
  private readonly referenceSemester = 6;

  stars = Array.from({ length: 36 }, (_, i) => i);
  petals = Array.from({ length: 10 }, (_, i) => i);
  semesters = Array.from({ length: 8 }, (_, i) => i);

  get currentSemester(): number {
    const today = new Date();
    const ref = this.semesterReferenceDate;

    let months = (today.getFullYear() - ref.getFullYear()) * 12
      + today.getMonth() - ref.getMonth();

    if (today.getDate() < ref.getDate()) months--;
    if (months < 0) return this.referenceSemester;

    // BCA has 8 semesters
    return Math.min(8, this.referenceSemester + Math.floor(months / 6));
  }

  highlights = [
    {
      title: 'Frontend development',
      description: 'Creating responsive, accessible interfaces with attention to layout, detail and the way people interact with an application.',
      technologies: 'Angular, TypeScript, HTML, CSS'
    },
    {
      title: 'Backend development',
      description: 'Developing APIs, application logic and structured services that keep software reliable and maintainable.',
      technologies: 'C#, ASP.NET Core, Web API'
    },
    {
      title: 'Database development',
      description: 'Working with relational data, entity relationships and persistence to support real application requirements.',
      technologies: 'SQL Server, Entity Framework Core'
    }
  ];

  principles = [
    { title: 'Understand before building', description: 'I like to understand the actual problem first, then work towards a solution that makes sense.' },
    { title: 'Build the whole picture', description: 'I consider how the interface, API and database work together instead of treating each part separately.' },
    { title: 'Keep getting better', description: 'Every project is a chance to learn something new, improve my approach and write better software.' }
  ];

  technologies = ['Angular', 'TypeScript', 'C#', 'ASP.NET Core', 'SQL Server', 'Entity Framework Core', 'HTML5', 'CSS3'];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const elements = this.host.nativeElement.querySelectorAll<HTMLElement>('.reveal');

    if (!('IntersectionObserver' in window)) {
      elements.forEach(el => el.classList.add('is-visible'));
      return;
    }

    // add class on enter, remove on leave, so it plays again
    this.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.intersectionRatio >= 0.12) {
          entry.target.classList.add('is-visible');
        } else if (!entry.isIntersecting) {
          entry.target.classList.remove('is-visible');
        }
      });
    }, { threshold: [0, 0.12] });

    elements.forEach(el => this.observer?.observe(el));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}