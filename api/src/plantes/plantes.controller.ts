import { Body, Controller, Get, Param, ParseIntPipe, Put } from '@nestjs/common';
import { PlantesService } from './plantes.service';
import { UpdatePlanteDto } from './update-plante.dto';

@Controller('plantes')
export class PlantesController {
  constructor(private s: PlantesService) {}

  @Get() liste() { return this.s.liste(); }
  @Put(':id') maj(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePlanteDto) { return this.s.maj(id, dto); }
}
