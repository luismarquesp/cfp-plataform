import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SpeakerDTO } from '@cfp-platform/shared-types';
import { CfpSubmissionComponent } from './cfp-submission.component';

describe('CfpSubmissionComponent', () => {
  let fixture: ComponentFixture<CfpSubmissionComponent>;
  let component: CfpSubmissionComponent;
  let httpMock: HttpTestingController;
  let hostEl: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CfpSubmissionComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CfpSubmissionComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    hostEl = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    httpMock.verify();
  });

  function setInputValue(selector: string, value: string): HTMLInputElement {
    const input = hostEl.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    return input;
  }

  it('should initialize Signals with empty/default values and disable submit button', () => {
    expect(component.name()).toBe('');
    expect(component.email()).toBe('');
    expect(component.talkTitle()).toBe('');
    expect(component.isGDE()).toBe(false);
    expect(component.status()).toBe('idle');
    expect(component.isFormValid()).toBe(false);
    expect(component.isSubmitDisabled()).toBe(true);

    const submitButton = hostEl.querySelector(
      'button[type="submit"]'
    ) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);
    expect(submitButton.getAttribute('aria-disabled')).toBe('true');
  });

  it('should render explicit labels and aria-required="true" on required fields', () => {
    const nameInput = hostEl.querySelector('#speaker-name') as HTMLInputElement;
    const emailInput = hostEl.querySelector(
      '#speaker-email'
    ) as HTMLInputElement;
    const talkInput = hostEl.querySelector('#talk-title') as HTMLInputElement;
    const gdeCheckbox = hostEl.querySelector('#speaker-gde') as HTMLInputElement;

    expect(hostEl.querySelector('label[for="speaker-name"]')).not.toBeNull();
    expect(hostEl.querySelector('label[for="speaker-email"]')).not.toBeNull();
    expect(hostEl.querySelector('label[for="talk-title"]')).not.toBeNull();
    expect(hostEl.querySelector('label[for="speaker-gde"]')).not.toBeNull();

    expect(nameInput.getAttribute('aria-required')).toBe('true');
    expect(emailInput.getAttribute('aria-required')).toBe('true');
    expect(talkInput.getAttribute('aria-required')).toBe('true');
    expect(gdeCheckbox.type).toBe('checkbox');
  });

  it('should set aria-invalid, aria-describedby, and role="alert" when touched fields are invalid', async () => {
    const emailInput = setInputValue('#speaker-email', 'invalid-email');
    emailInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(emailInput.getAttribute('aria-describedby')).toBe('email-error');

    const alertEl = hostEl.querySelector('#email-error[role="alert"]');
    expect(alertEl).not.toBeNull();
    expect(alertEl?.textContent).toContain('Enter a valid email address.');
  });

  it('should enable submit button when all required fields are valid', async () => {
    setInputValue('#speaker-name', 'Grace Hopper');
    setInputValue('#speaker-email', 'grace@example.com');
    setInputValue('#talk-title', 'Compilers for Everyone');
    await fixture.whenStable();

    expect(component.isFormValid()).toBe(true);
    expect(component.isSubmitDisabled()).toBe(false);

    const submitButton = hostEl.querySelector(
      'button[type="submit"]'
    ) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(false);
    expect(submitButton.getAttribute('aria-disabled')).toBe('false');
  });

  it('should submit proposal, disable button while submitting, and announce success in aria-live="polite"', async () => {
    setInputValue('#speaker-name', 'Grace Hopper');
    setInputValue('#speaker-email', 'grace@example.com');
    setInputValue('#talk-title', 'Compilers for Everyone');

    const gdeCheckbox = hostEl.querySelector('#speaker-gde') as HTMLInputElement;
    gdeCheckbox.checked = true;
    gdeCheckbox.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const form = hostEl.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(component.status()).toBe('submitting');
    const submitButton = hostEl.querySelector(
      'button[type="submit"]'
    ) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);
    expect(submitButton.getAttribute('aria-disabled')).toBe('true');

    const req = httpMock.expectOne('/api/cfp');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Grace Hopper',
      email: 'grace@example.com',
      talkTitle: 'Compilers for Everyone',
      isGDE: true,
    });

    const createdSpeaker: SpeakerDTO = {
      id: 'abc-123',
      name: 'Grace Hopper',
      email: 'grace@example.com',
      talkTitle: 'Compilers for Everyone',
      isGDE: true,
    };
    req.flush(createdSpeaker);
    await fixture.whenStable();

    expect(component.status()).toBe('success');
    expect(component.submittedSpeaker()).toEqual(createdSpeaker);

    const liveRegion = hostEl.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toContain('Compilers for Everyone');
    expect(liveRegion?.textContent).toContain('abc-123');
  });

  it('should transition to error status and announce error in aria-live="polite" on API failure', async () => {
    setInputValue('#speaker-name', 'Grace Hopper');
    setInputValue('#speaker-email', 'grace@example.com');
    setInputValue('#talk-title', 'Compilers for Everyone');
    await fixture.whenStable();

    const form = hostEl.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = httpMock.expectOne('/api/cfp');
    req.flush(
      { message: 'Validation failed on server' },
      { status: 400, statusText: 'Bad Request' }
    );
    await fixture.whenStable();

    expect(component.status()).toBe('error');
    const liveRegion = hostEl.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toContain('Validation failed on server');
  });

  it('should render a navigation link to /dashboard', () => {
    const navLink = hostEl.querySelector(
      'nav a[href="/dashboard"]'
    ) as HTMLAnchorElement | null;
    expect(navLink).not.toBeNull();
    expect(navLink?.textContent?.trim()).toBe('View Dashboard');
  });
});
