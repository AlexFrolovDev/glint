import {
  Controller,
  Get,
  HttpCode,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { WorkerPool } from './worker-pool.service';

@Controller()
export class EventsController {
  constructor(private readonly workerPool: WorkerPool) {}

  @Get('/fast')
  getEvents() {
    return { ok: true };
  }

  @Post('/events')
  @HttpCode(202)
  setEvents() {
    if (this.workerPool.isFull()) {
      throw new ServiceUnavailableException('Event queue is full!');
    }

    this.workerPool.submit(200).catch((err) => {
      console.error(err);
    });

    return { accepted: true };
  }
}
