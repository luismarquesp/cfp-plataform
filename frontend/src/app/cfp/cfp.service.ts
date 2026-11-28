import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CreateSpeakerPayload, SpeakerDTO } from '@cfp-platform/shared-types';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CfpService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/cfp';

  /** Submits a new talk proposal to the CFP backend endpoint. */
  submitProposal(payload: CreateSpeakerPayload): Observable<SpeakerDTO> {
    return this.http.post<SpeakerDTO>(this.apiUrl, payload);
  }

  /** Fetches all submitted talk proposals from the CFP backend endpoint. */
  getProposals(): Observable<SpeakerDTO[]> {
    return this.http.get<SpeakerDTO[]>(this.apiUrl);
  }
}
