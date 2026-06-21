import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';

class SubmitPaymentRefDto {
  reference: string;
  amount?: number;
}
class VerifyPaymentDto {
  status: 'VERIFIED' | 'REJECTED';
}

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  list() {
    return this.paymentsService.list();
  }

  @Post()
  submit(@Body() dto: SubmitPaymentRefDto) {
    return this.paymentsService.submit(dto);
  }

  @Get(':ref')
  byRef(@Param('ref') ref: string) {
    return this.paymentsService.byRef(ref);
  }

  @Patch(':id/verify')
  verify(@Param('id') id: string, @Body() dto: VerifyPaymentDto) {
    return this.paymentsService.verify(id, dto);
  }
}
