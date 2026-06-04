import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateAreaDto {
  @ApiProperty({ example: 'Moldeo' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;
}
