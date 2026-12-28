import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { firstValueFrom, from, timeout } from 'rxjs';
import { DataSource } from 'typeorm';

const LIMIT_SECONDS = 3;

@Injectable()
export class HealthService {
    private readonly logger = new Logger(HealthService.name);

    constructor(private readonly db: DataSource) {}

    /**
     * Throws when Postgres does not answer in time. Redis is left out on purpose: the server works without it, but then
     * counts no wrong passwords, and a public route should not tell anybody that.
     */
    async checkDatabase() {
        try {
            await firstValueFrom(from(this.db.query('SELECT 1')).pipe(timeout(LIMIT_SECONDS * 1000)));
        } catch (error) {
            this.logger.error(error.stack);
            throw new ServiceUnavailableException('Cơ sở dữ liệu không trả lời');
        }
    }
}
