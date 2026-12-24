export class ImageDto {
    id: number;
    filename: string;
    mimetype: string;

    /** Path on this server. */
    url: string;
    createdAt: Date;
    updatedAt: Date;
}
