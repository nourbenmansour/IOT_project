import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plante } from './plante.entity';
import { UpdatePlanteDto } from './update-plante.dto';

@Injectable()
export class PlantesService {
  constructor(@InjectRepository(Plante) private repo: Repository<Plante>) {}

  liste() { return this.repo.find({ order: { id: 'ASC' } }); }

  async maj(id: number, dto: UpdatePlanteDto) {
    const p = await this.repo.findOneBy({ id });
    if (!p) throw new NotFoundException('Plante introuvable');
    p.seuilHumidite = dto.seuilHumidite;
    return this.repo.save(p);
  }
}
