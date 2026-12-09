import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as path from 'path';
import { MesuresModule } from './mesures/mesures.module';
import { CommandesModule } from './commandes/commandes.module';
import { PlantesModule } from './plantes/plantes.module';
import { FeedbackModule } from './feedback/feedback.module';
import { ArrosagesModule } from './arrosages/arrosages.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      // lancer l'API depuis api/ : la base est à la racine du projet
      database: path.resolve(process.cwd(), '..', 'plantaqua.db'),
      autoLoadEntities: true,
      synchronize: false, // le schéma vient de ia/schema.sql
    }),
    MesuresModule,
    CommandesModule,
    PlantesModule,
    FeedbackModule,
    ArrosagesModule,
  ],
})
export class AppModule {}
