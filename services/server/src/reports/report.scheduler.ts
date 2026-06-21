import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as moment from 'moment-timezone';
import { ExcelService } from './excel.service';
import { ReportRepository } from './report.repository';

@Injectable()
export class ReportScheduler {
  private readonly logger = new Logger(ReportScheduler.name);
  private tz = process.env.REPORT_TZ || moment.tz.guess();

  constructor(private excel: ExcelService, private repo: ReportRepository) {}

  @Cron('0 0 10 * * *', { timeZone: process.env.REPORT_TZ })
  async runOpen() {
    const now = moment.tz(this.tz).toDate();
    this.logger.log('Generating open orders report');
    await this.excel.generateOpenOrdersReport(now);
  }

  @Cron('0 0 18 * * *', { timeZone: process.env.REPORT_TZ })
  async runClosed() {
    const now = moment.tz(this.tz).toDate();
    const last = await this.repo.lastRun('CLOSED_ORDERS');
    const since = last?.runAt ?? moment.tz(this.tz).startOf('day').toDate();
    this.logger.log(`Generating closed orders report since ${since.toISOString()}`);
    await this.excel.generateClosedOrdersReport(since, now);
  }
}
