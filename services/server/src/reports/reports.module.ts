import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ReportScheduler } from './report.scheduler';
import { ExcelService } from './excel.service';
import { ReportsController } from './reports.controller';
import { ReportRepository } from './report.repository';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [ReportScheduler, ExcelService, ReportRepository],
  controllers: [ReportsController],
  exports: [ExcelService],
})
export class ReportsModule {}
