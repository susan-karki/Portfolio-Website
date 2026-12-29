import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { EyesComponent } from '../../../eyes';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, EyesComponent],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class ContactComponent {
  private readonly http = inject(HttpClient);
  private readonly accessKey = '86def9d8-f8fd-4baf-87e3-f0b8da26c086';

  status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');
  model = { name: '', email: '', message: '', botcheck: false };

  send(form: NgForm): void {
    if (form.invalid || this.status() === 'sending') return;
    this.status.set('sending');

    const data = {
      access_key: this.accessKey,
      subject: `Portfolio message from ${this.model.name}`,
      ...this.model
    };

    this.http.post<{ success: boolean }>('https://api.web3forms.com/submit', data).subscribe({
      next: res => {
        this.status.set(res.success ? 'sent' : 'error');
        if (res.success) form.resetForm({ name: '', email: '', message: '', botcheck: false });
      },
      error: () => this.status.set('error')
    });
  }
}