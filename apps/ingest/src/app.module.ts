import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './Health/health.controller';
import { EventsController } from './Events/events.controller';
import { EventLoopService } from './EventLoop/eventLoop.service';
import { WorkerPool } from './Events/worker-pool.service';

@Module({
  imports: [],
  controllers: [AppController, HealthController, EventsController],
  providers: [AppService, EventLoopService, WorkerPool],
})
export class AppModule {}
