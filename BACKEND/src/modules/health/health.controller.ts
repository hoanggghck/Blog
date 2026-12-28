import { Controller, Get } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { HealthService } from './health.service';

/** For the programs that watch the server. The website does not call it, so it is not in the OpenAPI document. */
@ApiExcludeController()
@Controller('health')
export class HealthController extends BaseResponse {
    constructor(private readonly healthService: HealthService) {
        super();
    }

    /** Fails only when a restart of the server would help. */
    @Public()
    @Get('live')
    live() {
        return this.success({ message: 'Máy chủ đang chạy', result: true });
    }

    /** Fails while other requests would fail as well. */
    @Public()
    @Get('ready')
    async ready() {
        await this.healthService.checkDatabase();
        return this.success({ message: 'Máy chủ sẵn sàng', result: true });
    }
}
