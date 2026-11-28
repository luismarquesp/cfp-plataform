export interface SpeakerDTO {
  id: string;
  name: string;
  email: string;
  talkTitle: string;
  isGDE: boolean;
}

export type CreateSpeakerPayload = Omit<SpeakerDTO, 'id'>;

