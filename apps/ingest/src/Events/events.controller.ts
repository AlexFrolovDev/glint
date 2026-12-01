import { Controller, Get, Post } from "@nestjs/common";


@Controller()
export class EventsController {
    @Get('/fast')
    getEvents() {
        return { ok: true }
    }

    @Post('/events')
    setEvents() {
        const now = Date.now();

        while (Date.now() - now < 200) {
            
        }

        return { accepted: true }
    }
}