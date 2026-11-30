import 'reflect-metadata';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EventoController } from './evento.controller';
import { EventoService } from './evento.service';
import { CreateEventoDto } from './dto/create-evento.dto';

describe('EventoController', () => {
  let controller: EventoController;
  let validationPipe: ValidationPipe;

  const validPayload = {
    nome: 'Angular Summit',
    endereco: 'Av. Paulista, 1000 - São Paulo',
    capacidade: 300,
    data: '2027-03-15',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventoController],
      providers: [EventoService],
    }).compile();

    controller = module.get<EventoController>(EventoController);
    validationPipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });
  });

  const validateBody = (payload: unknown): Promise<CreateEventoDto> =>
    validationPipe.transform(payload, {
      type: 'body',
      metatype: CreateEventoDto,
    });

  it('should create an evento from a valid payload and store it', async () => {
    const dto = await validateBody(validPayload);
    expect(dto).toBeInstanceOf(CreateEventoDto);

    const created = controller.create(dto);

    expect(created.id).toBeDefined();
    expect(created).toMatchObject(validPayload);
    expect(controller.findAll()).toEqual([created]);
  });

  it('should reject payload with missing required fields with 400 Bad Request', async () => {
    await expect(validateBody({})).rejects.toThrow(BadRequestException);
    await expect(validateBody({ nome: 'Angular Summit' })).rejects.toThrow(
      BadRequestException
    );
  });

  it.each([0, -10, 12.5, '300'])(
    'should reject invalid capacidade %p with 400 Bad Request',
    async (capacidade) => {
      await expect(
        validateBody({ ...validPayload, capacidade })
      ).rejects.toThrow(BadRequestException);
    }
  );

  it.each(['15/03/2027', 'amanhã', '2027-02-30'])(
    'should reject invalid data %p with 400 Bad Request',
    async (data) => {
      await expect(validateBody({ ...validPayload, data })).rejects.toThrow(
        BadRequestException
      );
    }
  );

  it('should reject payload with unknown properties with 400 Bad Request', async () => {
    await expect(
      validateBody({ ...validPayload, extraField: 'not-allowed' })
    ).rejects.toThrow(BadRequestException);
  });
});
