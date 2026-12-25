import { User } from 'src/modules/user/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

/** One signed-in browser. Its refresh token is `<id>.<secret>`, and only hashes of the secret are stored. */
@Entity('sessions')
export class Session {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Index()
    @Column()
    userId: number;

    @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column()
    secretHash: string;

    /** The secret before this one, and when it was replaced. */
    @Column({ type: 'varchar', nullable: true })
    previousHash: string | null;

    @Column({ type: 'timestamptz', nullable: true })
    replacedAt: Date | null;

    @Column({ type: 'timestamptz' })
    expiresAt: Date;
}
