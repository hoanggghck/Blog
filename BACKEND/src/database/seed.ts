import { Logger } from '@nestjs/common';
import { runSeeders } from 'typeorm-extension';

import { User } from 'src/modules/user/entities/user.entity';
import dataSource from './data-source';

/** Fills an empty database with sample data. Runs on every start, so it must never touch existing data. */
export async function seed() {
    await dataSource.initialize();

    if (await dataSource.getRepository(User).exists()) {
        Logger.log('Database already has data, seeding skipped. Use "npm run db:reset" to start over.', 'Seed');
    } else {
        await runSeeders(dataSource);
        Logger.log('Sample data created.', 'Seed');
    }

    await dataSource.destroy();
}

if (require.main === module) {
    seed().catch((error) => {
        Logger.error(error.message, error.stack, 'Seed');
        process.exit(1);
    });
}
