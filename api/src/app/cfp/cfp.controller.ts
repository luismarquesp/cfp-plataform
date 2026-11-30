import { Body, Controller, Get, Post } from '@nestjs/common';
import { SpeakerDTO } from '@cfp-platform/shared-types';
import { CfpService } from './cfp.service';
import { CreateSpeakerDto } from './dto/create-speaker.dto';

@Controller('cfp')
export class CfpController {
  constructor(private readonly cfpService: CfpService) {}

  @Post()
  create(@Body() dto: CreateSpeakerDto): SpeakerDTO {
    return this.cfpService.create(dto);
  }

  @Get()
  findAll(): SpeakerDTO[] {
    return this.cfpService.findAll();
  }
}
