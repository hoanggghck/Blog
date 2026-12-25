import { Exclude } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('images')
export class Image {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    filename: string;

    @Column()
    mimetype: string;

    @Exclude()
    @Column({ type: 'bytea' })
    data: Buffer;

    @Column()
    url: string;

    /** Null for images from before this column existed. Only an admin can delete those. */
    @Exclude()
    @Column({ type: 'int', nullable: true })
    ownerId: number | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
