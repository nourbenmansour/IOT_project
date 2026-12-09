import { Body, Controller, Injectable, Module, Post } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFeedbackDto } from './create-feedback.dto';
import { Feedback } from './feedback.entity';

@Injectable()
export class FeedbackService {
  constructor(@InjectRepository(Feedback) private repo: Repository<Feedback>) {}
  creer(dto: CreateFeedbackDto) { return this.repo.save(this.repo.create(dto)); }
}

@Controller('feedback')
export class FeedbackController {
  constructor(private s: FeedbackService) {}
  @Post() creer(@Body() dto: CreateFeedbackDto) { return this.s.creer(dto); }
}

@Module({ imports: [TypeOrmModule.forFeature([Feedback])], controllers: [FeedbackController], providers: [FeedbackService] })
export class FeedbackModule {}
