import { SpeakerDTO } from '@cfp-platform/shared-types';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateSpeakerDto implements Omit<SpeakerDTO, 'id'> {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  name!: string;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  talkTitle!: string;

  @IsBoolean()
  isGDE!: boolean;
}
