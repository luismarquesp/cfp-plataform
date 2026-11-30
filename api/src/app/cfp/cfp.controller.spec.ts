import 'reflect-metadata';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CfpController } from './cfp.controller';
import { CfpService } from './cfp.service';
import { CreateSpeakerDto } from './dto/create-speaker.dto';

describe('CfpController', () => {
  let controller: CfpController;
  let validationPipe: ValidationPipe;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CfpController],
      providers: [CfpService],
    }).compile();

    controller = module.get<CfpController>(CfpController);
    validationPipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });
  });

  const validateBody = (payload: unknown): Promise<CreateSpeakerDto> =>
    validationPipe.transform(payload, {
      type: 'body',
      metatype: CreateSpeakerDto,
    });

  it('should return an empty array when no speakers have been submitted', () => {
    expect(controller.findAll()).toEqual([]);
  });

  it('should return all submitted speakers in order', async () => {
    const firstPayload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Analytical Engine Patterns',
      isGDE: true,
    };
    const secondPayload = {
      name: 'Grace Hopper',
      email: 'grace@example.com',
      talkTitle: 'Compilers for Everyone',
      isGDE: false,
    };

    const first = controller.create(await validateBody(firstPayload));
    const second = controller.create(await validateBody(secondPayload));

    expect(controller.findAll()).toEqual([first, second]);
  });

  it('should create a speaker from a valid payload and list it', async () => {
    const validPayload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Analytical Engine Patterns',
      isGDE: true,
    };

    const dto = await validateBody(validPayload);
    expect(dto).toBeInstanceOf(CreateSpeakerDto);

    const created = controller.create(dto);
    expect(created.id).toBeDefined();
    expect(created).toMatchObject(validPayload);
    expect(controller.findAll()).toEqual([created]);
  });

  it('should reject payload with missing required fields with 400 Bad Request', async () => {
    await expect(validateBody({})).rejects.toThrow(BadRequestException);

    try {
      await validateBody({ name: 'Ada' });
      fail('Expected BadRequestException');
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect((error as BadRequestException).getStatus()).toBe(400);
    }
  });

  it('should reject payload with invalid email with 400 Bad Request', async () => {
    const invalidEmailPayload = {
      name: 'Ada Lovelace',
      email: 'not-an-email',
      talkTitle: 'Analytical Engine Patterns',
      isGDE: false,
    };

    await expect(validateBody(invalidEmailPayload)).rejects.toThrow(
      BadRequestException
    );
  });

  it('should reject payload with non-boolean isGDE with 400 Bad Request', async () => {
    const invalidBooleanPayload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Analytical Engine Patterns',
      isGDE: 'yes',
    };

    await expect(validateBody(invalidBooleanPayload)).rejects.toThrow(
      BadRequestException
    );
  });

  it('should reject payload with unknown properties with 400 Bad Request', async () => {
    const extraPropertyPayload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Analytical Engine Patterns',
      isGDE: true,
      extraField: 'not-allowed',
    };

    await expect(validateBody(extraPropertyPayload)).rejects.toThrow(
      BadRequestException
    );
  });
});
