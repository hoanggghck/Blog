import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BlogModule } from '../blog/blog.module';
import { BlogLike } from './entities/blog-like.entity';
import { RankingController } from './ranking.controller';
import { ReactionController } from './reaction.controller';
import { ReactionService } from './reaction.service';

@Module({
    imports: [TypeOrmModule.forFeature([BlogLike]), BlogModule],
    controllers: [ReactionController, RankingController],
    providers: [ReactionService],
})
export class ReactionModule {}
