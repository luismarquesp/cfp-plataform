import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreateSpeakerPayload, SpeakerDTO } from '@cfp-platform/shared-types';
import { CfpService } from './cfp.service';

describe('CfpService', () => {
  let service: CfpService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CfpService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should send POST /api/cfp and return created SpeakerDTO', () => {
    const payload: CreateSpeakerPayload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Signals in Angular',
      isGDE: true,
    };
    const expectedResponse: SpeakerDTO = {
      id: 'speaker-1',
      ...payload,
    };

    let actualResponse: SpeakerDTO | undefined;
    service.submitProposal(payload).subscribe((res) => {
      actualResponse = res;
    });

    const req = httpMock.expectOne('/api/cfp');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(expectedResponse);

    expect(actualResponse).toEqual(expectedResponse);
  });

  it('should send GET /api/cfp and return SpeakerDTO[]', () => {
    const expectedList: SpeakerDTO[] = [
      {
        id: 'speaker-1',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        talkTitle: 'Signals in Angular',
        isGDE: true,
      },
    ];

    let actualList: SpeakerDTO[] | undefined;
    service.getProposals().subscribe((res) => {
      actualList = res;
    });

    const req = httpMock.expectOne('/api/cfp');
    expect(req.request.method).toBe('GET');
    req.flush(expectedList);

    expect(actualList).toEqual(expectedList);
  });
});
