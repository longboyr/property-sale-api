import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import {
  PricePosition,
  Property,
  PropertySearchResult,
} from './properties/types';

@Injectable()
export class PropertiesService {
  private readonly properties: Property[] = [];

  addProperty(payload: CreatePropertyDto): Property {
    const property: Property = {
      id: randomUUID(),
      address: payload.address,
      suburb: payload.suburb,
      salePrice: payload.salePrice,
      description: payload.description,
      createdAt: new Date(),
    };
    this.properties.push(property);
    return property;
  }

  search(query: SearchPropertiesDto): PropertySearchResult[] {
    const all = this.properties;
    const target = query.suburb
      ? all.filter((p) => p.suburb === query.suburb)
      : all.slice();

    if (target.length === 0) return [];

    const suburbAgg = new Map<string, { sum: number; count: number }>();
    for (const p of all) {
      const agg = suburbAgg.get(p.suburb) ?? { sum: 0, count: 0 };
      agg.sum += p.salePrice;
      agg.count += 1;
      suburbAgg.set(p.suburb, agg);
    }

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
}
