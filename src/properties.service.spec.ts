import { Test, TestingModule } from '@nestjs/testing';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

describe('PropertiesService', () => {
  let service: PropertiesService;
  const mockCache = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  } as const;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PropertiesService,
        { provide: CACHE_MANAGER, useValue: mockCache },
      ],
    }).compile();

    service = module.get<PropertiesService>(PropertiesService);
  });

  it('adds a property and returns it with id and createdAt', async () => {
    const dto: CreatePropertyDto = {
      address: '10 Main St',
      suburb: 'Richmond',
      salePrice: 900000,
      description: '3 bed townhouse',
    };

    const created = await service.addProperty(dto);
    expect(created.id).toBeDefined();
    expect(created.createdAt).toBeInstanceOf(Date);
    expect(created.address).toBe(dto.address);
    expect(created.suburb).toBe(dto.suburb);
    expect(created.salePrice).toBe(dto.salePrice);
  });

  it('search returns pricePosition relative to suburb average', async () => {
    await service.addProperty({
      address: 'A',
      suburb: 'X',
      salePrice: 100,
      description: 'A',
    });
    await service.addProperty({
      address: 'B',
      suburb: 'X',
      salePrice: 300,
      description: 'B',
    });
    await service.addProperty({
      address: 'C',
      suburb: 'Y',
      salePrice: 1000,
      description: 'C',
    });

    const resultsAll = await service.search({});
    const mapAll = new Map(resultsAll.map((r) => [r.address, r.pricePosition]));
    // Suburb X avg = 200 -> A BELOW, B ABOVE
    expect(mapAll.get('A')).toBe('BELOW');
    expect(mapAll.get('B')).toBe('ABOVE');

    // Filter by suburb X only
    const resultsX = await service.search({ suburb: 'X' });
    expect(resultsX).toHaveLength(2);
    expect(new Set(resultsX.map((r) => r.suburb))).toEqual(new Set(['X']));
  });
});
