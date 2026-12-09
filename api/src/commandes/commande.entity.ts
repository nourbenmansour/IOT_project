import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('commandes')
export class Commande {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'text' }) type: 'ouvrir' | 'fermer';
  @Column({ type: 'text', default: 'en_attente' }) statut: 'en_attente' | 'executee';
  @Column({ name: 'cree_le', type: 'text', nullable: true }) creeLe: string;
}
