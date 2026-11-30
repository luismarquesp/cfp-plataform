import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { EventoDTO } from '@cfp-platform/shared-types';
import { EventoService } from './evento.service';

type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

type EventoField = 'nome' | 'endereco' | 'capacidade' | 'data';

const ERROR_MESSAGES: Record<EventoField, Record<string, string>> = {
  nome: {
    required: 'O nome do evento é obrigatório.',
    minlength: 'O nome do evento deve ter pelo menos 2 caracteres.',
  },
  endereco: {
    required: 'O endereço é obrigatório.',
    minlength: 'O endereço deve ter pelo menos 5 caracteres.',
  },
  capacidade: {
    required: 'A capacidade é obrigatória.',
    min: 'A capacidade deve ser de pelo menos 1 pessoa.',
    pattern: 'A capacidade deve ser um número inteiro.',
  },
  data: {
    required: 'A data do evento é obrigatória.',
  },
};

const trimmedRequired = (control: AbstractControl<string>) =>
  control.value?.trim() ? null : { required: true };

@Component({
  selector: 'app-evento-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './evento-form.component.html',
  styleUrl: './evento-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventoFormComponent {
  private readonly eventoService = inject(EventoService);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly form = this.fb.group({
    nome: ['', [trimmedRequired, Validators.minLength(2)]],
    endereco: ['', [trimmedRequired, Validators.minLength(5)]],
    capacidade: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.pattern(/^\d+$/),
    ]),
    data: ['', Validators.required],
  });

  readonly status = signal<SubmissionStatus>('idle');
  readonly errorMessage = signal<string | null>(null);
  readonly submittedEvento = signal<EventoDTO | null>(null);

  private readonly formEvent = toSignal(this.form.events, {
    initialValue: null,
  });

  readonly isFormValid = computed(() => {
    this.formEvent();
    return this.form.valid;
  });

  readonly isSubmitDisabled = computed(
    () => !this.isFormValid() || this.status() === 'submitting'
  );

  readonly fieldErrors = computed<Record<EventoField, string | null>>(() => {
    this.formEvent();
    return {
      nome: this.visibleError('nome'),
      endereco: this.visibleError('endereco'),
      capacidade: this.visibleError('capacidade'),
      data: this.visibleError('data'),
    };
  });

  onSubmit(): void {
    this.form.markAllAsTouched();

    if (this.isSubmitDisabled()) {
      return;
    }

    this.status.set('submitting');
    this.errorMessage.set(null);
    this.submittedEvento.set(null);

    const { nome, endereco, capacidade, data } = this.form.getRawValue();

    this.eventoService
      .createEvento({
        nome: nome.trim(),
        endereco: endereco.trim(),
        capacidade: Number(capacidade),
        data,
      })
      .subscribe({
        next: (evento) => {
          this.submittedEvento.set(evento);
          this.status.set('success');
          this.form.reset();
        },
        error: (err) => {
          const apiMessage = err?.error?.message;
          const formattedMessage = Array.isArray(apiMessage)
            ? apiMessage.join(', ')
            : typeof apiMessage === 'string'
              ? apiMessage
              : 'Não foi possível cadastrar o evento. Tente novamente.';
          this.errorMessage.set(formattedMessage);
          this.status.set('error');
        },
      });
  }

  private visibleError(field: EventoField): string | null {
    const control = this.form.controls[field];
    if (!control.touched || !control.errors) {
      return null;
    }
    const [errorKey] = Object.keys(control.errors);
    return ERROR_MESSAGES[field][errorKey] ?? 'Valor inválido.';
  }
}
