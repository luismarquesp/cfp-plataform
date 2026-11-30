import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreateEventoPayload, EventoDTO } from '@cfp-platform/shared-types';
import { EventoService } from './evento.service';

describe('EventoService', () => {
  let service: EventoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EventoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should send POST /api/eventos and return created EventoDTO', () => {
    const payload: CreateEventoPayload = {
      nome: 'Angular Summit',
      endereco: 'Av. Paulista, 1000 - São Paulo',
      capacidade: 300,
      data: '2027-03-15',
    };
    const expectedResponse: EventoDTO = { id: 'evento-1', ...payload };

    let actualResponse: EventoDTO | undefined;
    service.createEvento(payload).subscribe((res) => {
      actualResponse = res;
    });

    const req = httpMock.expectOne('/api/eventos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(expectedResponse);

    expect(actualResponse).toEqual(expectedResponse);
  });
});
