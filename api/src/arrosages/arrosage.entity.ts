import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('arrosages')
export class Arrosage {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'text' }) horodatage: string;
  @Column({ name: 'duree_s', type: 'integer' }) dureeS: number;
  @Column({ type: 'text' }) source: 'regle' | 'ia' | 'manuel';
}
