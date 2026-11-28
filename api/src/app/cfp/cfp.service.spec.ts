import { Test, TestingModule } from '@nestjs/testing';
import { CfpService } from './cfp.service';
import { CreateSpeakerDto } from './dto/create-speaker.dto';

describe('CfpService', () => {
  let service: CfpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CfpService],
    }).compile();

    service = module.get<CfpService>(CfpService);
  });

  it('should initially return an empty list of speakers', () => {
    expect(service.findAll()).toEqual([]);
  });

  it('should create a speaker with a generated UUID and store it', () => {
    const dto: CreateSpeakerDto = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Analytical Engine Patterns',
      isGDE: true,
    };

    const created = service.create(dto);

    expect(created.id).toBeDefined();
    expect(created.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(created).toEqual({
      id: created.id,
      name: dto.name,
      email: dto.email,
      talkTitle: dto.talkTitle,
      isGDE: dto.isGDE,
    });
    expect(service.findAll()).toEqual([created]);
  });

  it('should list all created speakers in submission order', () => {
    const first = service.create({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Analytical Engine Patterns',
      isGDE: true,
    });
    const second = service.create({
      name: 'Grace Hopper',
      email: 'grace@example.com',
      talkTitle: 'Compilers and Beyond',
      isGDE: false,
    });

    expect(service.findAll()).toEqual([first, second]);
  });
});
