import { existsSync } from 'fs';
import { join } from 'path';
import sharp from 'sharp';

import { IMAGE_FOLDER } from 'src/common/constant/image-folder';
import { Image } from 'src/modules/image/entities/image.entity';

import { Account, picture, TestApp } from './setup/app';

describe('images', () => {
    let t: TestApp;
    let author: Account;

    const upload = (file: Buffer, name = 'photo.png') =>
        t.request('post', '/images/upload', author.accessToken).attach('file', file, name);
    const remove = (id: number) => t.request('delete', `/images/${id}`, author.accessToken);

    beforeAll(async () => {
        t = await TestApp.start();
        author = await t.register('author');
    });
    afterAll(() => t.stop());

    it('keeps an image as WebP on disk until it is deleted', async () => {
        const { status, body } = await upload(await picture());
        expect(status).toBe(201);
        expect(body.result).toEqual({
            id: expect.any(Number),
            filename: expect.stringMatching(/^[\w-]{36}\.webp$/),
            mimetype: 'image/webp',
            url: `/images/${body.result.filename}`,
            width: 8,
            height: 8,
            createdAt: expect.any(String),
            updatedAt: expect.any(String),
        });

        const served = await t.request('get', body.result.url);
        expect(served.headers['content-type']).toBe('image/webp');
        expect(served.body.subarray(8, 12).toString()).toBe('WEBP');

        expect((await remove(body.result.id)).status).toBe(200);
        expect(existsSync(join(IMAGE_FOLDER, body.result.filename))).toBe(false);
    });

    it('turns a photo upright, makes it smaller and forgets where it was taken', async () => {
        const photo = await sharp(await picture(3000, 1000))
            .jpeg()
            .withExifMerge({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '21/1 1/1 0/1' } })
            .withMetadata({ orientation: 6 })
            .toBuffer();
        expect(await sharp(photo).metadata()).toMatchObject({ orientation: 6, exif: expect.any(Buffer) });

        const { result } = (await upload(photo, 'photo.jpg')).body;
        expect([result.width, result.height]).toEqual([640, 1920]);
        const stored = await sharp((await t.request('get', result.url)).body).metadata();
        expect([stored.width, stored.height, stored.orientation, stored.exif]).toEqual([640, 1920, undefined, undefined]);
        await remove(result.id);
    });

    it('accepts PNG, JPEG and WebP by what is in the file, not by its name', async () => {
        const image = sharp(await picture());
        const [png, jpeg, webp] = [await image.clone().png().toBuffer(), await image.clone().jpeg().toBuffer(), await image.clone().webp().toBuffer()];
        // Some phones write such photos, and browsers show them.
        const scan = jpeg.indexOf(Buffer.from([0xff, 0xda]));
        const withStrayBytes = Buffer.concat([jpeg.subarray(0, scan), Buffer.from([1, 2, 3]), jpeg.subarray(scan)]);

        for (const file of [png, jpeg, webp, withStrayBytes]) {
            const { status, body } = await upload(file, 'no-extension');
            expect(status).toBe(201);
            await remove(body.result.id);
        }

        const refused = {
            'a page': Buffer.from('<html><script>alert(1)</script></html>'),
            'an SVG': Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><script>alert(1)</script></svg>'),
            'a GIF': await image.clone().gif().toBuffer(),
            'a TIFF': await image.clone().tiff().toBuffer(),
            'an empty file': Buffer.alloc(0),
            'half a PNG': (await picture(200, 200)).subarray(0, 150),
            'the start of a PNG and then a page': Buffer.concat([png.subarray(0, 8), Buffer.from('<html></html>')]),
            'too many pixels': await picture(5001, 5000),
        };
        for (const [name, file] of Object.entries(refused)) {
            const { status, body } = await upload(file);
            expect([name, status, body.message]).toEqual([name, 415, expect.stringContaining('Chỉ nhận ảnh PNG, JPEG hoặc WebP')]);
        }
    });

    it('opens one image at a time, because a large one takes hundreds of megabytes', async () => {
        const file = await picture(2000, 2000);
        const { toBuffer } = sharp.prototype;
        let open = 0;
        let most = 0;
        // Not with `sharp.counters()`: other threads change those numbers while they are read.
        const spy = jest.spyOn(sharp.prototype, 'toBuffer').mockImplementation(function (...options) {
            most = Math.max(most, ++open);
            return toBuffer.apply(this, options).finally(() => open--);
        });
        const answers = await Promise.all([upload(file), upload(Buffer.from('no image')), upload(file), upload(file)]);
        spy.mockRestore();

        expect(answers.map(({ status }) => status)).toEqual([201, 415, 201, 201]);
        expect(most).toBe(1);
        for (const { body } of answers) if (body.result) await remove(body.result.id);
    });

    it('keeps the file while the database still has the image', async () => {
        const { result } = (await upload(await picture())).body;
        jest.spyOn(t.db.getRepository(Image), 'remove').mockRejectedValueOnce(new Error('the database is away'));
        expect((await remove(result.id)).status).toBe(500);
        expect((await t.request('get', result.url)).status).toBe(200);
        expect((await remove(result.id)).status).toBe(200);
    });

    it('refuses more than 5 MB, also as the cover of a post', async () => {
        const large = Buffer.alloc(5 * 1024 * 1024 + 1);
        const cover = t.request('post', '/blog', author.accessToken).attach('thumbnail', large, 'cover.png');
        for (const { status, body } of [await upload(large), await cover]) {
            expect([status, body.message]).toEqual([413, 'Ảnh tối đa 5MB']);
        }
    });

    it('needs a file', async () => {
        const { status, body } = await t.request('post', '/images/upload', author.accessToken);
        expect([status, body.message]).toEqual([400, 'Không có file upload']);
    });
});
