import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { availableParallelism } from 'os';
import { join } from 'path';
import Piscina from 'piscina';

@Injectable()
export class WorkerPool implements OnModuleInit, OnModuleDestroy {
  private static readonly MAX_QUEUE = 100;
  private pool: Piscina;

  constructor() {}

  onModuleInit() {
    const cores = availableParallelism();
    this.pool = new Piscina({
      filename: join(__dirname, 'block.worker.js'),
      maxThreads: Math.max(1, cores - 1),
      maxQueue: 100,
    });
  }

  async onModuleDestroy() {
    await this.pool.destroy();
  }

  submit(ms: number) {
    return this.pool.run(ms);
  }

  isFull(): boolean {
    return this.pool.queueSize >= WorkerPool.MAX_QUEUE;
  }
}
