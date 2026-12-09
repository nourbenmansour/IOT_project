import { Controller, Get, Query } from '@nestjs/common';
import { MesuresService } from './mesures.service';

@Controller('mesures')
export class MesuresController {
  constructor(private s: MesuresService) {}

  @Get('dernier')
  dernier() {
    return this.s.dernier();
  }

  @Get()
  periode(@Query('de') de?: string, @Query('a') a?: string) {
    return this.s.periode(de, a);
  }
}
