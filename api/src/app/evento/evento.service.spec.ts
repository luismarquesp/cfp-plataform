import { Test, TestingModule } from '@nestjs/testing';
import { EventoService } from './evento.service';
import { CreateEventoDto } from './dto/create-evento.dto';

describe('EventoService', () => {
  let service: EventoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EventoService],
    }).compile();

    service = module.get<EventoService>(EventoService);
  });

  it('should initially return an empty list of eventos', () => {
    expect(service.findAll()).toEqual([]);
  });

  it('should create an evento with a generated UUID and store it in memory', () => {
    const dto: CreateEventoDto = {
      nome: 'Angular Summit',
      endereco: 'Av. Paulista, 1000 - São Paulo',
      capacidade: 300,
      data: '2027-03-15',
    };

    const created = service.create(dto);

    expect(created.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(created).toEqual({ id: created.id, ...dto });
    expect(service.findAll()).toEqual([created]);
  });

  it('should list all created eventos in insertion order', () => {
    const first = service.create({
      nome: 'Angular Summit',
      endereco: 'Av. Paulista, 1000 - São Paulo',
      capacidade: 300,
      data: '2027-03-15',
    });
    const second = service.create({
      nome: 'NestJS Day',
      endereco: 'Rua da Praia, 50 - Porto Alegre',
      capacidade: 120,
      data: '2027-05-20',
    });

    expect(service.findAll()).toEqual([first, second]);
  });
});
