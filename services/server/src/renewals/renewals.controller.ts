import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RenewalsService } from './renewals.service';

class CreateRenewalDto {
  customerPhone: string;
  plan: string;
  period?: string;
}

@ApiTags('renewals')
@Controller('renewals')
export class RenewalsController {
  constructor(private readonly renewalsService: RenewalsService) {}

  @Post()
  create(@Body() dto: CreateRenewalDto) {
    return this.renewalsService.create(dto);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.renewalsService.get(id);
  }
}
