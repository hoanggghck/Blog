import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
// Development imports
import { UserModule } from './modules/user/user.module';
import { envConfig } from './config/env';
import { DatabaseModule } from './database.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtGlobalModule } from './jwt.module';
import { RoleModule } from './modules/role/role.module';
import { BlogModule } from './modules/blog/blog.module';
import { TagModule } from './modules/tag/tag.module';
import { RedisModule } from './redis.module';
import { ReactionModule } from './modules/reaction/reaction.module';
import { JwtAuthGuard } from './common/guard/jwt-auth.guard';
import { RolesGuard } from './common/guard/roles.guard';
import { ShutdownService } from './common/shutdown/shutdown.service';
import { ThrottleGuard } from './common/throttle/throttle.guard';
import { ImageModule } from './modules/image/image.module';
import { CategoryModule } from './modules/category/category.module';
import { CommentModule } from './modules/comment/comment.module';
import { HealthModule } from './modules/health/health.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, load: [envConfig] }),
        JwtGlobalModule,
        DatabaseModule,
        UserModule,
        AuthModule,
        RoleModule,
        BlogModule,
        TagModule,
        ReactionModule,
        RedisModule,
        ImageModule,
        CategoryModule,
        CommentModule,
        HealthModule,
    ],
    providers: [
        ShutdownService,
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: RolesGuard,
        },
        {
            provide: APP_GUARD,
            useClass: ThrottleGuard,
        },
    ],
})
export class AppModule {}
