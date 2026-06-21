import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { ReportRepository } from './report.repository';
import * as fs from 'fs';

@Controller('reports')
export class ReportsController {
  constructor(private repo: ReportRepository) {}

  @Get()
  list() {
    return this.repo.list();
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res() res: Response) {
    const r = await this.repo.get(id);
    if (!r || !fs.existsSync(r.path)) return res.status(404).send('Not found');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${r.path.split('/').pop()}"`);
    fs.createReadStream(r.path).pipe(res);
  }
}
