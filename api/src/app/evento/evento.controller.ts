import { Body, Controller, Get, Post } from '@nestjs/common';
import { EventoDTO } from '@cfp-platform/shared-types';
import { CreateEventoDto } from './dto/create-evento.dto';
import { EventoService } from './evento.service';

@Controller('eventos')
export class EventoController {
  constructor(private readonly eventoService: EventoService) {}

  @Post()
  create(@Body() dto: CreateEventoDto): EventoDTO {
    return this.eventoService.create(dto);
  }

  @Get()
  findAll(): EventoDTO[] {
    return this.eventoService.findAll();
  }
}
