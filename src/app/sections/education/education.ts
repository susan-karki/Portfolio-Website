
import {
  AfterViewInit,
  Component,
  OnDestroy,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-education',
  standalone: true,
  templateUrl: './education.html',
  styleUrl: './education.css'
})
export class EducationComponent implements AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;

  education = {
    degree: 'Bachelor of Computer Applications',
    abbreviation: 'BCA',
    semester: '6th Semester',
    institution: 'K&K College',
    location: 'Nepal',
    status: 'Currently Studying',
    description:
      'Building a strong foundation in computer applications, software development, programming, and information technology.',
    focusAreas: [
      'Programming & Problem Solving',
      'Software Development',
      'Database Management',
      'Web Technologies',
      'Computer Fundamentals',
      'Application Development'
    ]
  };

  get focusAreaCount(): string {
    return String(this.education.focusAreas.length).padStart(2, '0');
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('education-visible');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    document
      .querySelectorAll('#education .education-reveal')
      .forEach(element => this.observer?.observe(element));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
