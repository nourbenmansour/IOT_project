import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { Mesure } from './mesure.entity';

const p2 = (n: number) => String(n).padStart(2, '0');
/** Le script Python écrit l'heure locale sans fuseau ("2026-12-09T20:35:39") : on compare dans le même format. */
function versLocal(s: string): string {
  const d = new Date(s);
  if (isNaN(d.getTime())) throw new BadRequestException(`Date invalide : ${s}`);
  if (!/[zZ]|[+-]\d\d:?\d\d$/.test(s)) return s.replace(' ', 'T');
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
}

@Injectable()
export class MesuresService {
  constructor(@InjectRepository(Mesure) private repo: Repository<Mesure>) {}

  dernier() {
    return this.repo.findOne({ where: {}, order: { id: 'DESC' } });
  }

  periode(de?: string, a?: string) {
    const d = de ? versLocal(de) : undefined;
    const f = a ? versLocal(a) : undefined;
    const where = d && f ? { horodatage: Between(d, f) } : d ? { horodatage: MoreThanOrEqual(d) } : f ? { horodatage: LessThanOrEqual(f) } : {};
    return this.repo.find({ where, order: { horodatage: 'ASC' }, take: 20000 });
  }
}
