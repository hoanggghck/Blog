import { CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

import { Blog } from 'src/modules/blog/entities/blog.entity';
import { User } from 'src/modules/user/entities/user.entity';

/** The primary key allows one like for each user and post. */
@Entity('blog_likes')
export class BlogLike {
    @PrimaryColumn()
    blogId: number;

    @PrimaryColumn()
    userId: number;

    @ManyToOne(() => Blog, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'blogId' })
    blog: Blog;

    @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User;

    @Index()
    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;
}
