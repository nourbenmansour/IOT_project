import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Commande } from './commande.entity';
import { CreateCommandeDto } from './create-commande.dto';

@Injectable()
export class CommandesService {
  constructor(@InjectRepository(Commande) private repo: Repository<Commande>) {}

  creer(dto: CreateCommandeDto) {
    return this.repo.save(this.repo.create({ type: dto.type, statut: 'en_attente', creeLe: new Date().toISOString() }));
  }

  enAttente() {
    return this.repo.find({ where: { statut: 'en_attente' }, order: { id: 'ASC' } });
  }
}
