import 'reflect-metadata';
import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { SeederOptions } from 'typeorm-extension';

import { databaseOptions } from 'src/config/connections';
import { readEnv } from 'src/config/env';

const options: DataSourceOptions & SeederOptions = {
    ...databaseOptions(readEnv()),
    seeds: ['dist/database/seeds/**/*.js'],
};

/** For the scripts in this folder and the TypeORM command line. The app connects through DatabaseModule. */
const dataSource = new DataSource(options);

export default dataSource;

/**
 * For a script that somebody runs next to the server. It leaves pending migrations to the server, because one of them
 * writes images to the disk of whoever runs it, and that must not be a container that is thrown away afterwards.
 */
export const connectBesideServer = () => dataSource.setOptions({ migrationsRun: false }).initialize();
