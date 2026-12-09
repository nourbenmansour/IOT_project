import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mesure } from './mesure.entity';
import { MesuresController } from './mesures.controller';
import { MesuresService } from './mesures.service';

@Module({ imports: [TypeOrmModule.forFeature([Mesure])], controllers: [MesuresController], providers: [MesuresService], exports: [TypeOrmModule] })
export class MesuresModule {}
