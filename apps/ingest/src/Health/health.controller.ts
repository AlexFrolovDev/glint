import { Controller, Get } from "@nestjs/common";
import { EventLoopService } from "../EventLoop/eventLoop.service";


@Controller()
export class HealthController {
    constructor(private readonly evtLoopService: EventLoopService){

    }
    @Get('/health')
    getSnapshot() {
        return this.evtLoopService.snapshot();
    }
}