import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import {
  EventBusService,
  PROPERTY_CREATED,
  PropertyCreatedEventPayload,
} from './event-bus.service';

@Injectable()
export class PropertyAggregateHandler implements OnModuleInit {
  constructor(
    private readonly events: EventBusService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  onModuleInit(): void {
    this.events.on<PropertyCreatedEventPayload>(
      PROPERTY_CREATED,
      async (payload) => {
        const key = this.getSuburbAvgKey(payload.suburb);
        const current = (await this.cache.get<{ sum: number; count: number }>(
          key,
        )) ?? { sum: 0, count: 0 };
        const updated = {
          sum: current.sum + payload.price,
          count: current.count + 1,
        };
        await this.cache.set(key, updated, 60_000);
      },
    );
  }

  private getSuburbAvgKey(suburb: string): string {
    return `suburb:avg:${suburb}`;
  }
}
