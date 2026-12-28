import { Logger, UnsupportedMediaTypeException } from '@nestjs/common';
import sharp from 'sharp';

const MAX_SIDE = 1920;
const MAX_PIXELS = 25_000_000;

const logger = new Logger('Images');

// Only these can be opened, whatever the name of the file says. Not SVG, because it can hold scripts.
sharp.block({ operation: ['VipsForeignLoad'] });
sharp.unblock({
    operation: ['VipsForeignLoadJpegBuffer', 'VipsForeignLoadPngBuffer', 'VipsForeignLoadWebpBuffer'],
});

// An image of 25 megapixels takes up to 250 MB while it is open, and more with several threads, which are hardly faster.
sharp.concurrency(1);
let queue: Promise<unknown> = Promise.resolve();

/**
 * Makes a WebP of at most 1920 pixels on each side. What the camera wrote into the file, such as the place, is gone.
 * Works on one image at a time, or a few small files could use up the memory of the server.
 */
export function toWebp(file: Buffer) {
    const converted = queue.then(() => convert(file));
    queue = Promise.allSettled([converted]).then(() => undefined);
    return converted;
}

async function convert(file: Buffer) {
    try {
        // The default for `failOn` also refuses photos with small mistakes, which every browser shows.
        return await sharp(file, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
            .autoOrient()
            .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
            .webp()
            .toBuffer({ resolveWithObject: true });
    } catch (error) {
        // The visitor only learns that it failed. This may also be the server, for example without memory.
        logger.warn(error.message);
        throw new UnsupportedMediaTypeException('Không đọc được ảnh. Chỉ nhận ảnh PNG, JPEG hoặc WebP, tối đa 25 megapixel');
    }
}
