import { UnsupportedMediaTypeException } from '@nestjs/common';
import sharp from 'sharp';

const MAX_SIDE = 1920;
const MAX_PIXELS = 50_000_000;

// Only these can be opened, whatever the name of the file says. Not SVG, because it can hold scripts.
sharp.block({ operation: ['VipsForeignLoad'] });
sharp.unblock({
    operation: ['VipsForeignLoadJpegBuffer', 'VipsForeignLoadPngBuffer', 'VipsForeignLoadWebpBuffer'],
});

/** Makes a WebP of at most 1920 pixels on each side. What the camera wrote into the file, such as the place, is gone. */
export async function toWebp(file: Buffer) {
    try {
        // The default for `failOn` also refuses photos with small mistakes, which every browser shows.
        return await sharp(file, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
            .autoOrient()
            .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
            .webp()
            .toBuffer({ resolveWithObject: true });
    } catch (cause) {
        throw new UnsupportedMediaTypeException(
            'Không đọc được ảnh. Chỉ nhận ảnh PNG, JPEG hoặc WebP, tối đa 50 megapixel',
            { cause },
        );
    }
}
