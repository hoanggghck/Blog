import { BeforeApplicationShutdown, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { IncomingMessage, Server, ServerResponse } from 'http';
import type { Socket } from 'net';

// Docker kills a container 10 seconds after it told it to stop.
const LIMIT_SECONDS = 8;

/** The client then sends nothing more on this connection, and Node closes it after the answer. */
const endConnection = (answer: ServerResponse) => {
    if (!answer.headersSent) answer.setHeader('Connection', 'close');
};

/**
 * Lets the server stop at once when the running requests are answered. Nest takes no new connections, but then waits for
 * the open ones to end, and a client such as Next.js keeps them open for its next request.
 */
@Injectable()
export class ShutdownService implements OnModuleInit, BeforeApplicationShutdown {
    private readonly logger = new Logger(ShutdownService.name);
    /** The newest answer on each open connection that has sent a request. */
    private readonly answers = new Map<Socket, ServerResponse>();
    private server: Server;
    private stopping = false;

    constructor(private readonly adapterHost: HttpAdapterHost) {}

    onModuleInit() {
        this.server = this.adapterHost.httpAdapter.getHttpServer();
        // Before the listener of Express, which may answer at once
        this.server.prependListener('request', ({ socket }: IncomingMessage, answer: ServerResponse) => {
            if (!this.answers.has(socket)) socket.once('close', () => this.answers.delete(socket));
            this.answers.set(socket, answer);
            if (this.stopping) endConnection(answer);
        });
    }

    beforeApplicationShutdown(signal?: string) {
        this.stopping = true;
        this.answers.forEach(endConnection);

        // What is left then has nothing to wait for, such as a connection that a browser opened in advance.
        const timer = setInterval(() => {
            if (this.countRunning() === 0) this.server.closeAllConnections();
        }, 50);
        this.server.once('close', () => clearInterval(timer));

        if (signal) setTimeout(() => this.giveUp(), LIMIT_SECONDS * 1000);
    }

    private countRunning() {
        return [...this.answers.values()].filter((answer) => !answer.writableFinished).length;
    }

    private giveUp() {
        this.logger.warn(`Stopped after ${LIMIT_SECONDS} seconds. Requests without an answer: ${this.countRunning()}`);
        process.exit(1);
    }
}
