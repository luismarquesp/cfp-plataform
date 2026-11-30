import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { EventoDTO } from '@cfp-platform/shared-types';
import { CreateEventoDto } from './dto/create-evento.dto';

@Injectable()
export class EventoService {
  private readonly eventos: EventoDTO[] = [];

  create(dto: CreateEventoDto): EventoDTO {
    const evento: EventoDTO = {
      id: randomUUID(),
      nome: dto.nome,
      endereco: dto.endereco,
      capacidade: dto.capacidade,
      data: dto.data,
    };
    this.eventos.push(evento);
    return evento;
  }

  findAll(): EventoDTO[] {
    return [...this.eventos];
  }
}
