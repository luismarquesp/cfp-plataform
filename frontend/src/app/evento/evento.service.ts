import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CreateEventoPayload, EventoDTO } from '@cfp-platform/shared-types';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EventoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/eventos';

  /** Cadastra um novo local de evento no backend. */
  createEvento(payload: CreateEventoPayload): Observable<EventoDTO> {
    return this.http.post<EventoDTO>(this.apiUrl, payload);
  }
}
