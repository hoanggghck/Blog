import { join } from 'path';

/** Uploaded images are only here, so production needs a volume for this folder. See README.md. */
export const IMAGE_FOLDER = join(__dirname, '../../../public/images');
