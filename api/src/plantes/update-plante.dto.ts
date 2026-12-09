import { IsNumber, Max, Min } from 'class-validator';

export class UpdatePlanteDto {
  @IsNumber() @Min(0) @Max(100)
  seuilHumidite: number;
}
