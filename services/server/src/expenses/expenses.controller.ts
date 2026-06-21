import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ExpensesService } from './expenses.service';

class CreateExpenseDto {
  source: 'SMS' | 'MANUAL';
  amount: number;
  merchant?: string;
  when?: string;
  rawText?: string;
}

class BulkCreateExpensesDto {
  expenses: CreateExpenseDto[];
}

@ApiTags('expenses')
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  list() {
    return this.expensesService.list();
  }

  @Post()
  create(@Body() dto: CreateExpenseDto) {
    return this.expensesService.create(dto);
  }

  @Post('bulk')
  bulk(@Body() dto: BulkCreateExpensesDto) {
    return this.expensesService.bulk(dto);
  }
}
