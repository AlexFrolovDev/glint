import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ELDHistogram, monitorEventLoopDelay } from "node:perf_hooks";

export interface LatencySnapshot {
    p50: number;
    p99: number;
    max: number;
}

@Injectable()
export class EventLoopService implements OnModuleInit, OnModuleDestroy {
    private readonly hist: ELDHistogram | undefined = monitorEventLoopDelay({ resolution: 10 });

    async onModuleInit() {
        this.hist?.enable();
        console.log('Enabled')
    }

    async onModuleDestroy() {
        this.hist?.disable();
        console.log('Disabled')
    }

    snapshot(): LatencySnapshot {
        console.log('/snapshot')
        const p50 = this.hist!.percentile(50) / 1e6;
        const p99 = this.hist!.percentile(99) / 1e6;
        const max = this.hist!.max / 1e6;

        console.log('Resetting')
        this.hist!.reset();

        return { p50, p99, max };
    }
}