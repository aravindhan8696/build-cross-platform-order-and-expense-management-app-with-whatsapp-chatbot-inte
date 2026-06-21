import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CloseOrderDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  closedAt?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
