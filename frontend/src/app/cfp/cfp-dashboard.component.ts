import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeakerDTO } from '@cfp-platform/shared-types';

@Component({
  selector: 'app-cfp-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cfp-dashboard.component.html',
  styleUrl: './cfp-dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CfpDashboardComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly speakers: WritableSignal<SpeakerDTO[]> = signal<SpeakerDTO[]>([]);
  readonly isLoading: WritableSignal<boolean> = signal<boolean>(true);
  readonly errorMessage: WritableSignal<string | null> = signal<string | null>(
    null
  );

  ngOnInit(): void {
    this.loadProposals();
  }

  /** Fetches all submitted talk proposals from GET /api/cfp. */
  loadProposals(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.http.get<SpeakerDTO[]>('/api/cfp').subscribe({
      next: (data) => {
        this.speakers.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        const apiMessage = err?.error?.message;
        const formattedMessage = Array.isArray(apiMessage)
          ? apiMessage.join(', ')
          : typeof apiMessage === 'string'
            ? apiMessage
            : 'Unable to load proposals. Please try again.';
        this.errorMessage.set(formattedMessage);
        this.isLoading.set(false);
      },
    });
  }
}
