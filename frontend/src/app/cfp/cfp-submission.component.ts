import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeakerDTO } from '@cfp-platform/shared-types';
import { CfpService } from './cfp.service';

type TouchedFields = {
  name: boolean;
  email: boolean;
  talkTitle: boolean;
};

type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-cfp-submission',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cfp-submission.component.html',
  styleUrl: './cfp-submission.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CfpSubmissionComponent {
  private readonly cfpService = inject(CfpService);

  readonly name = signal<string>('');
  readonly email = signal<string>('');
  readonly talkTitle = signal<string>('');
  readonly isGDE = signal<boolean>(false);
  readonly touched = signal<TouchedFields>({
    name: false,
    email: false,
    talkTitle: false,
  });
  readonly status = signal<SubmissionStatus>('idle');
  readonly errorMessage = signal<string | null>(null);
  readonly submittedSpeaker = signal<SpeakerDTO | null>(null);

  readonly nameError = computed<string | null>(() => {
    const value = this.name().trim();
    if (!value) {
      return 'Speaker name is required.';
    }
    if (value.length < 2) {
      return 'Speaker name must be at least 2 characters.';
    }
    return null;
  });

  readonly emailError = computed<string | null>(() => {
    const value = this.email().trim();
    if (!value) {
      return 'Email address is required.';
    }
    if (!EMAIL_REGEX.test(value)) {
      return 'Enter a valid email address.';
    }
    return null;
  });

  readonly talkTitleError = computed<string | null>(() => {
    const value = this.talkTitle().trim();
    if (!value) {
      return 'Talk title is required.';
    }
    if (value.length < 3) {
      return 'Talk title must be at least 3 characters.';
    }
    return null;
  });

  readonly showNameError = computed(
    () => this.touched().name && this.nameError() !== null
  );
  readonly showEmailError = computed(
    () => this.touched().email && this.emailError() !== null
  );
  readonly showTalkTitleError = computed(
    () => this.touched().talkTitle && this.talkTitleError() !== null
  );

  readonly isFormValid = computed(
    () =>
      this.nameError() === null &&
      this.emailError() === null &&
      this.talkTitleError() === null
  );

  readonly isSubmitDisabled = computed(
    () => !this.isFormValid() || this.status() === 'submitting'
  );

  onNameInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.name.set(target.value);
  }

  onEmailInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.email.set(target.value);
  }

  onTalkTitleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.talkTitle.set(target.value);
  }

  onIsGdeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.isGDE.set(target.checked);
  }

  markTouched(field: keyof TouchedFields): void {
    this.touched.update((prev) => ({ ...prev, [field]: true }));
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.touched.set({ name: true, email: true, talkTitle: true });

    if (this.isSubmitDisabled()) {
      return;
    }

    this.status.set('submitting');
    this.errorMessage.set(null);
    this.submittedSpeaker.set(null);

    this.cfpService
      .submitProposal({
        name: this.name().trim(),
        email: this.email().trim(),
        talkTitle: this.talkTitle().trim(),
        isGDE: this.isGDE(),
      })
      .subscribe({
        next: (speaker) => {
          this.submittedSpeaker.set(speaker);
          this.status.set('success');
          this.name.set('');
          this.email.set('');
          this.talkTitle.set('');
          this.isGDE.set(false);
          this.touched.set({ name: false, email: false, talkTitle: false });
        },
        error: (err) => {
          const apiMessage = err?.error?.message;
          const formattedMessage = Array.isArray(apiMessage)
            ? apiMessage.join(', ')
            : typeof apiMessage === 'string'
              ? apiMessage
              : 'Unable to submit proposal. Please try again.';
          this.errorMessage.set(formattedMessage);
          this.status.set('error');
        },
      });
  }
}
