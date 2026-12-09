import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('feedback')
export class Feedback {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'mesure_id', type: 'integer' }) mesureId: number;
  @Column({ type: 'text' }) avis: 'trop_tot' | 'trop_tard';
}
