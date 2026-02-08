import { Injectable, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.module';

export interface RefreshTokenRecord {
  sessionId: string;
  refreshTokenId: string;
  userId: number;
  revoked: boolean;
  expiresAt: number;
}

@Injectable()
export class RedisService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async setRefreshToken(record: RefreshTokenRecord): Promise<void> {
    const key = `token:${record.sessionId}`;
    await this.redis.setex(key, record.expiresAt, JSON.stringify(record));
  }

  async getRefreshToken(sessionId: string): Promise<RefreshTokenRecord | null> {
    const data = await this.redis.get(`token:${sessionId}`);
    if (!data) return null;
    return JSON.parse(data) as RefreshTokenRecord;
  }

  async deleteRefreshToken(sessionId: string): Promise<void> {
    await this.redis.del(`token:${sessionId}`);
  }

  async isHealthy(): Promise<boolean> {
    try {
      const result = await this.redis.ping();
      return result === 'PONG';
    } catch {
      return false;
    }
  }
}
