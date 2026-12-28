export class ImageDto {
    id: number;
    filename: string;
    mimetype: string;

    /** Path on this server. */
    url: string;

    /** In pixels. Null for old images. */
    width: number | null;
    height: number | null;
    createdAt: Date;
    updatedAt: Date;
}
