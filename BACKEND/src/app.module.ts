import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
// Development imports
import { UserModule } from './modules/user/user.module';
import { RateLimiterMiddleware } from './common/middleware/rate-limiter.middleware';
import { envConfig } from './config/env';
import { DatabaseModule } from './database.module';
import { AuthModule } from './modules/auth/auth.module';
import { TokenRepoModule } from './modules/token/token.module';
import { JwtGlobalModule } from './jwt.module';
import { RoleModule } from './modules/role/role.module';
import { BlogModule } from './modules/blog/blog.module';
import { TagModule } from './modules/tag/tag.module';
import { RedisModule } from './redis.module';
import { ReactionModule } from './modules/reaction/reaction.module';
import { NotificationModule } from './modules/notification/notification.module';
import { JwtAuthGuard } from './common/guard/jwt-auth.guard';
import { RolesGuard } from './common/guard/roles.guard';
import { ImageModule } from './modules/image/image.module';
import { CategoryModule } from './modules/category/category.module';
import { CommentModule } from './modules/comment/comment.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, load: [envConfig] }),
        JwtGlobalModule,
        DatabaseModule,
        TokenRepoModule,
        UserModule,
        AuthModule,
        RoleModule,
        BlogModule,
        TagModule,
        ReactionModule,
        RedisModule,
        NotificationModule,
        ImageModule,
        CategoryModule,
        CommentModule
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: RolesGuard,
        }
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(RateLimiterMiddleware).forRoutes("/login", "/register")
    }
}
