import { Module, Global, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { RedisService } from './redis.service';

export const REDIS_CLIENT = 'REDIS_CLIENT';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('RedisModule');
        const url = configService.get<string>('redis.url', 'redis://localhost:6379');
        const client = new Redis(url);

        client.on('connect', () => logger.log('Redis connection established'));
        client.on('error', (err) => logger.error('Redis connection error', err.message));
        client.on('close', () => logger.warn('Redis connection closed'));
        client.on('reconnecting', () => logger.log('Redis reconnecting...'));

        return client;
      },
      inject: [ConfigService],
    },
    RedisService,
  ],
  exports: [REDIS_CLIENT, RedisService],
})
export class RedisModule {}
