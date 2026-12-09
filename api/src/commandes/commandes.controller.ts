import { Body, Controller, Get, Post } from '@nestjs/common';
import { CommandesService } from './commandes.service';
import { CreateCommandeDto } from './create-commande.dto';

@Controller('commandes')
export class CommandesController {
  constructor(private s: CommandesService) {}

  @Post() creer(@Body() dto: CreateCommandeDto) { return this.s.creer(dto); }
  @Get('en-attente') enAttente() { return this.s.enAttente(); }
}
