import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('mesures')
export class Mesure {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'text' }) horodatage: string;
  @Column({ name: 'humidite_sol', type: 'real', nullable: true }) humiditeSol: number;
  @Column({ type: 'real', nullable: true }) temperature: number;
  @Column({ name: 'humidite_air', type: 'real', nullable: true }) humiditeAir: number;
  @Column({ name: 'pluie_prevue', type: 'real', nullable: true }) pluiePrevue: number;
}
