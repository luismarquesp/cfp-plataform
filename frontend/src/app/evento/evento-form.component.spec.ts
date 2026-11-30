import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventoDTO } from '@cfp-platform/shared-types';
import { EventoFormComponent } from './evento-form.component';

describe('EventoFormComponent', () => {
  let fixture: ComponentFixture<EventoFormComponent>;
  let component: EventoFormComponent;
  let httpMock: HttpTestingController;
  let hostEl: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventoFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(EventoFormComponent);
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

  function fillValidForm(): void {
    setInputValue('#evento-nome', 'Angular Summit');
    setInputValue('#evento-endereco', 'Av. Paulista, 1000 - São Paulo');
    setInputValue('#evento-capacidade', '300');
    setInputValue('#evento-data', '2027-03-15');
  }

  function submitButton(): HTMLButtonElement {
    return hostEl.querySelector('button[type="submit"]') as HTMLButtonElement;
  }

  it('should initialize with an empty Reactive Form, idle status and disabled submit', () => {
    expect(component.form.getRawValue()).toEqual({
      nome: '',
      endereco: '',
      capacidade: null,
      data: '',
    });
    expect(component.status()).toBe('idle');
    expect(component.isFormValid()).toBe(false);
    expect(component.isSubmitDisabled()).toBe(true);
    expect(submitButton().disabled).toBe(true);
    expect(submitButton().getAttribute('aria-disabled')).toBe('true');
  });

  it('should render explicit labels and aria-required="true" on every field', () => {
    for (const id of [
      'evento-nome',
      'evento-endereco',
      'evento-capacidade',
      'evento-data',
    ]) {
      expect(hostEl.querySelector(`label[for="${id}"]`)).not.toBeNull();
      expect(
        hostEl.querySelector(`#${id}`)?.getAttribute('aria-required')
      ).toBe('true');
    }
    expect((hostEl.querySelector('#evento-capacidade') as HTMLInputElement).type).toBe('number');
    expect((hostEl.querySelector('#evento-data') as HTMLInputElement).type).toBe('date');
  });

  it('should show accessible field errors only after the field is touched', async () => {
    const capacidadeInput = setInputValue('#evento-capacidade', '0');
    await fixture.whenStable();
    expect(hostEl.querySelector('#evento-capacidade-error')).toBeNull();

    capacidadeInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(capacidadeInput.getAttribute('aria-invalid')).toBe('true');
    expect(capacidadeInput.getAttribute('aria-describedby')).toBe(
      'evento-capacidade-error'
    );
    const alertEl = hostEl.querySelector(
      '#evento-capacidade-error[role="alert"]'
    );
    expect(alertEl?.textContent).toContain(
      'A capacidade deve ser de pelo menos 1 pessoa.'
    );
  });

  it('should show errors for each field as the user tabs through empty fields', async () => {
    (hostEl.querySelector('#evento-nome') as HTMLInputElement).dispatchEvent(
      new Event('blur')
    );
    await fixture.whenStable();
    (
      hostEl.querySelector('#evento-endereco') as HTMLInputElement
    ).dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(hostEl.querySelector('#evento-nome-error')).not.toBeNull();
    expect(
      hostEl.querySelector('#evento-endereco-error')?.textContent
    ).toContain('O endereço é obrigatório.');
  });

  it('should treat whitespace-only nome as missing', async () => {
    const nomeInput = setInputValue('#evento-nome', '   ');
    nomeInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(component.fieldErrors().nome).toBe(
      'O nome do evento é obrigatório.'
    );
  });

  it('should ignore surrounding whitespace when checking minimum length', async () => {
    fillValidForm();
    const nomeInput = setInputValue('#evento-nome', ' a ');
    nomeInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(component.isFormValid()).toBe(false);
    expect(component.fieldErrors().nome).toBe(
      'O nome do evento deve ter pelo menos 2 caracteres.'
    );
  });

  it('should enable submit when all fields are valid', async () => {
    fillValidForm();
    await fixture.whenStable();

    expect(component.isFormValid()).toBe(true);
    expect(submitButton().disabled).toBe(false);
  });

  it('should POST the EventoDTO payload, disable submit while saving and announce success', async () => {
    fillValidForm();
    await fixture.whenStable();

    (hostEl.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit')
    );
    await fixture.whenStable();

    expect(component.status()).toBe('submitting');
    expect(submitButton().disabled).toBe(true);

    const req = httpMock.expectOne('/api/eventos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'Angular Summit',
      endereco: 'Av. Paulista, 1000 - São Paulo',
      capacidade: 300,
      data: '2027-03-15',
    });

    const created: EventoDTO = { id: 'evento-1', ...req.request.body };
    req.flush(created);
    await fixture.whenStable();

    expect(component.status()).toBe('success');
    expect(component.submittedEvento()).toEqual(created);
    expect(component.form.getRawValue().nome).toBe('');

    const liveRegion = hostEl.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent).toContain('Angular Summit');
    expect(liveRegion?.textContent).toContain('evento-1');
  });

  it('should announce API errors in the aria-live region', async () => {
    fillValidForm();
    await fixture.whenStable();

    (hostEl.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit')
    );
    await fixture.whenStable();

    httpMock
      .expectOne('/api/eventos')
      .flush(
        { message: ['capacidade must not be less than 1'] },
        { status: 400, statusText: 'Bad Request' }
      );
    await fixture.whenStable();

    expect(component.status()).toBe('error');
    expect(
      hostEl.querySelector('[aria-live="polite"]')?.textContent
    ).toContain('capacidade must not be less than 1');
  });
});
