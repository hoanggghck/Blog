import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { createHash, createHmac, randomBytes } from 'crypto';
import { LessThan, MoreThan, Repository } from 'typeorm';

import { Env, envConfig } from 'src/config/env';
import { Session } from './entities/session.entity';

/** A session ends this long after the login, however often it is used. */
const LIFETIME = 30 * 24 * 60 * 60 * 1000;

/** A secret is replaced at most this often, so tabs that open together are never two secrets behind. */
const REPLACE_AFTER = 30 * 1000;

const hash = (secret: string) => createHash('sha256').update(secret).digest('hex');

@Injectable()
export class SessionService {
    constructor(
        @InjectRepository(Session)
        private readonly sessions: Repository<Session>,

        @Inject(envConfig.KEY)
        private readonly env: Env,
    ) {}

    async start(userId: number) {
        await this.sessions.delete({ userId, expiresAt: LessThan(new Date()) });

        const secret = randomBytes(32).toString('base64url');
        const expiresAt = new Date(Date.now() + LIFETIME);
        const { id } = await this.sessions.save({ userId, secretHash: hash(secret), expiresAt });
        return { refreshToken: `${id}.${secret}`, expiresAt };
    }

    /**
     * Returns the user and the token to send next time, or null when the session is over.
     *
     * The token before the current one still works, because the answer with the current one may never have arrived. An
     * older one shows that two parties use the session. One of them may be a thief, so the session ends for both.
     */
    async renew(refreshToken = '') {
        const [id, secret] = refreshToken.split('.');
        if (!isUUID(id) || !secret) return null;

        const session = await this.sessions.findOne({
            where: { id, expiresAt: MoreThan(new Date()) },
            relations: { user: true },
        });
        if (!session) return null;

        const { user, expiresAt, secretHash, previousHash, replacedAt } = session;
        const given = hash(secret);
        if (given !== secretHash && given !== previousHash) {
            await this.sessions.delete({ id });
            return null;
        }
        if (given === secretHash) {
            const isNew = replacedAt !== null && Date.now() - replacedAt.getTime() < REPLACE_AFTER;
            if (isNew) return { user, expiresAt, refreshToken };

            const { affected } = await this.sessions.update(
                { id, secretHash: given },
                { secretHash: hash(this.secretAfter(secret)), previousHash: given, replacedAt: new Date() },
            );
            // Either another request with this token was faster and has stored the same secret, or a logout was.
            if (!affected && !(await this.sessions.existsBy({ id }))) return null;
        }
        return { user, expiresAt, refreshToken: `${id}.${this.secretAfter(secret)}` };
    }

    /** Does not look at the secret, because `renew` ends the session for a wrong one as well. */
    async end(refreshToken = '') {
        const [id] = refreshToken.split('.');
        if (isUUID(id)) await this.sessions.delete({ id });
    }

    /**
     * Everyone who sends the same secret gets the same next one. It needs the server's key, so an old secret does not
     * reveal the later ones. The prefix keeps it apart from the signatures of access tokens, made with the same key.
     */
    private secretAfter(secret: string) {
        return createHmac('sha256', this.env.JWT_SECRET).update(`refresh:${secret}`).digest('base64url');
    }
}
