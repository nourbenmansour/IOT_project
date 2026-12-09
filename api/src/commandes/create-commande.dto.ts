import { IsIn } from 'class-validator';

export class CreateCommandeDto {
  @IsIn(['ouvrir', 'fermer'])
  type: 'ouvrir' | 'fermer';
}
