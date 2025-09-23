import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { randomUUID } from 'crypto';
import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import {
  PricePosition,
  Property,
  PropertySearchResult,
} from './properties/types';
import {
  EventBusService,
  PROPERTY_CREATED,
} from './properties/event-bus.service';

@Injectable()
export class PropertiesService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly events: EventBusService,
  ) {}
  private readonly properties: Property[] = [];

  async addProperty(payload: CreatePropertyDto): Promise<Property> {
    const property: Property = {
      id: randomUUID(),
      address: payload.address,
      suburb: payload.suburb,
      salePrice: payload.salePrice,
      description: payload.description,
      createdAt: new Date(),
    };
    this.properties.push(property);
    await this.events.emit(PROPERTY_CREATED, {
      suburb: property.suburb,
      price: property.salePrice,
    });
    return property;
  }

  async search(query: SearchPropertiesDto): Promise<PropertySearchResult[]> {
    const all = this.properties;
    const target = query.suburb
      ? all.filter((p) => p.suburb === query.suburb)
      : all.slice();

    if (target.length === 0) return [];

    const requestedSuburbs = Array.from(new Set(target.map((p) => p.suburb)));
    const suburbAgg = await this.getOrBuildSuburbAverages(
      requestedSuburbs,
      all,
    );

    const epsilon = 1e-6;
    const getPosition = (price: number, suburb: string): PricePosition => {
      const agg = suburbAgg.get(suburb)!;
      const avg = agg.sum / agg.count;
      if (Math.abs(price - avg) <= epsilon) return 'EQUAL';
      return price > avg ? 'ABOVE' : 'BELOW';
    };

    return target.map((p) => ({
      address: p.address,
      suburb: p.suburb,
      salePrice: p.salePrice,
      pricePosition: getPosition(p.salePrice, p.suburb),
      description: p.description,
    }));
  }

  private getSuburbAvgKey(suburb: string): string {
    return `suburb:avg:${suburb}`;
  }

  private async getOrBuildSuburbAverages(
    suburbs: string[],
    all: Property[],
  ): Promise<Map<string, { sum: number; count: number }>> {
    const result = new Map<string, { sum: number; count: number }>();

    await Promise.all(
      suburbs.map(async (s) => {
        const cached = await this.cache.get<{ sum: number; count: number }>(
          this.getSuburbAvgKey(s),
        );
        if (cached) {
          result.set(s, cached);
        }
      }),
    );

    const misses = suburbs.filter((s) => !result.has(s));
    if (misses.length > 0) {
      const fresh = new Map<string, { sum: number; count: number }>();
      for (const p of all) {
        const agg = fresh.get(p.suburb) ?? { sum: 0, count: 0 };
        agg.sum += p.salePrice;
        agg.count += 1;
        fresh.set(p.suburb, agg);
      }
      await Promise.all(
        misses.map(async (s) => {
          const agg = fresh.get(s) ?? { sum: 0, count: 0 };
          await this.cache.set(this.getSuburbAvgKey(s), agg, 86_400_000);
          result.set(s, agg);
        }),
      );
    }

    return result;
  }
}
