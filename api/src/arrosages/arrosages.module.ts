import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Arrosage } from './arrosage.entity';

@Injectable()
export class ArrosagesService {
  constructor(@InjectRepository(Arrosage) private repo: Repository<Arrosage>) {}
  liste() {
    return this.repo.find({ order: { id: 'DESC' }, take: 500 });
  }
}

@Controller('arrosages')
export class ArrosagesController {
  constructor(private s: ArrosagesService) {}
  @Get() liste() { return this.s.liste(); }
}

@Module({ imports: [TypeOrmModule.forFeature([Arrosage])], controllers: [ArrosagesController], providers: [ArrosagesService] })
export class ArrosagesModule {}
