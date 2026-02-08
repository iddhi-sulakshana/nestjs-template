import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import {
  HealthCheckService,
  TypeOrmHealthIndicator,
  MemoryHealthIndicator,
} from '@nestjs/terminus';
import { RedisService } from '../../redis/redis.service';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthCheckService,
          useValue: { check: vi.fn().mockResolvedValue({ status: 'ok', details: {} }) },
        },
        { provide: TypeOrmHealthIndicator, useValue: { pingCheck: vi.fn() } },
        {
          provide: MemoryHealthIndicator,
          useValue: { checkHeap: vi.fn(), checkRSS: vi.fn() },
        },
        { provide: RedisService, useValue: { isHealthy: vi.fn().mockResolvedValue(true) } },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
