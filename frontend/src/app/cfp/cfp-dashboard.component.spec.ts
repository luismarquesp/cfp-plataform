import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SpeakerDTO } from '@cfp-platform/shared-types';
import { CfpDashboardComponent } from './cfp-dashboard.component';

describe('CfpDashboardComponent', () => {
  let fixture: ComponentFixture<CfpDashboardComponent>;
  let component: CfpDashboardComponent;
  let httpMock: HttpTestingController;
  let hostEl: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CfpDashboardComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CfpDashboardComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    hostEl = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should initialize Signals with empty speakers, isLoading true, and null errorMessage', () => {
    expect(component.speakers()).toEqual([]);
    expect(component.isLoading()).toBe(true);
    expect(component.errorMessage()).toBeNull();

    fixture.detectChanges();
    const req = httpMock.expectOne('/api/cfp');
    expect(req.request.method).toBe('GET');

    const liveRegion = hostEl.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toContain('Loading submitted proposals...');

    req.flush([]);
  });

  it('should fetch proposals from GET /api/cfp and render a semantic table', async () => {
    const mockSpeakers: SpeakerDTO[] = [
      {
        id: '1',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        talkTitle: 'Analytical Engine Patterns',
        isGDE: true,
      },
      {
        id: '2',
        name: 'Grace Hopper',
        email: 'grace@example.com',
        talkTitle: 'Compilers for Everyone',
        isGDE: false,
      },
    ];

    fixture.detectChanges();
    const req = httpMock.expectOne('/api/cfp');
    expect(req.request.method).toBe('GET');
    req.flush(mockSpeakers);
    await fixture.whenStable();

    expect(component.isLoading()).toBe(false);
    expect(component.errorMessage()).toBeNull();
    expect(component.speakers()).toEqual(mockSpeakers);

    const table = hostEl.querySelector('table.proposals-table');
    expect(table).not.toBeNull();

    const headers = Array.from(
      hostEl.querySelectorAll('thead th[scope="col"]')
    ).map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Speaker', 'Email', 'Talk Title', 'GDE']);

    const rows = hostEl.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Ada Lovelace');
    expect(rows[0].textContent).toContain('ada@example.com');
    expect(rows[0].textContent).toContain('Analytical Engine Patterns');
    expect(rows[0].querySelector('.gde-badge--yes')?.textContent?.trim()).toBe(
      'Yes'
    );

    expect(rows[1].textContent).toContain('Grace Hopper');
    expect(rows[1].querySelector('.gde-badge--yes')).toBeNull();
    expect(rows[1].querySelector('.gde-badge')?.textContent?.trim()).toBe('No');
  });

  it('should render accessible empty state when GET /api/cfp returns []', async () => {
    fixture.detectChanges();
    const req = httpMock.expectOne('/api/cfp');
    req.flush([]);
    await fixture.whenStable();

    expect(component.isLoading()).toBe(false);
    expect(component.speakers()).toEqual([]);
    expect(hostEl.querySelector('table')).toBeNull();

    const liveRegion = hostEl.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toContain(
      'No talk proposals have been submitted yet.'
    );
  });

  it('should display an accessible role="alert" error message when GET /api/cfp fails', async () => {
    fixture.detectChanges();
    const req = httpMock.expectOne('/api/cfp');
    req.flush(
      { message: 'Failed to load proposals from server' },
      { status: 500, statusText: 'Internal Server Error' }
    );
    await fixture.whenStable();

    expect(component.isLoading()).toBe(false);
    expect(component.speakers()).toEqual([]);
    expect(component.errorMessage()).toBe(
      'Failed to load proposals from server'
    );
    expect(hostEl.querySelector('table')).toBeNull();

    const alertEl = hostEl.querySelector('[role="alert"]');
    expect(alertEl).not.toBeNull();
    expect(alertEl?.textContent).toContain(
      'Failed to load proposals from server'
    );
  });

  it('should render a navigation link back to the submission form', async () => {
    fixture.detectChanges();
    httpMock.expectOne('/api/cfp').flush([]);
    await fixture.whenStable();

    const navLink = hostEl.querySelector(
      'nav a[href="/"]'
    ) as HTMLAnchorElement | null;
    expect(navLink).not.toBeNull();
    expect(navLink?.textContent?.trim()).toBe('Submit Proposal');
  });
});
