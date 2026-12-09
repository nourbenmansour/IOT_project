import { IsIn, IsInt } from 'class-validator';

export class CreateFeedbackDto {
  @IsInt() mesureId: number;
  @IsIn(['trop_tot', 'trop_tard']) avis: 'trop_tot' | 'trop_tard';
}
