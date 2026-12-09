import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Plante } from './plante.entity';
import { PlantesController } from './plantes.controller';
import { PlantesService } from './plantes.service';

@Module({ imports: [TypeOrmModule.forFeature([Plante])], controllers: [PlantesController], providers: [PlantesService] })
export class PlantesModule {}
