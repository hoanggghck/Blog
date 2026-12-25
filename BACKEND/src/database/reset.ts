import { Logger } from '@nestjs/common';
import { runSeeders } from 'typeorm-extension';

import { readEnv } from 'src/config/env';
import dataSource from './data-source';
import { clearDatabase } from './clear';

/** Deletes all data and seeds again. Only run by hand, through "npm run db:reset". */
async function reset() {
    if (readEnv().NODE_ENV === 'production') {
        throw new Error('db:reset deletes all data and is disabled in production.');
    }

    await dataSource.initialize();
    await clearDatabase(dataSource);
    await runSeeders(dataSource);
    await dataSource.destroy();
    Logger.log('All data deleted and sample data created.', 'DbReset');
}

reset().catch((error) => {
    Logger.error(error.message, error.stack, 'DbReset');
    process.exit(1);
});
