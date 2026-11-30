export interface EventoDTO {
  id: string;
  nome: string;
  endereco: string;
  capacidade: number;
  /** Data do evento no formato ISO 8601 (YYYY-MM-DD). */
  data: string;
}

export type CreateEventoPayload = Omit<EventoDTO, 'id'>;
