import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('plantes')
export class Plante {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'text' }) nom: string;
  @Column({ type: 'text' }) profil: 'grasse' | 'interieur' | 'aromatique';
  @Column({ name: 'seuil_humidite', type: 'real' }) seuilHumidite: number;
}
