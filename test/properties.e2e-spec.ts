import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request, { Response } from 'supertest';
import type { Server } from 'http';
import { PropertiesModule } from './../src/properties/properties.module';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

type CreatedProperty = {
  id: string;
  address: string;
  suburb: string;
  salePrice: number;
  description: string;
  createdAt: string | Date;
};

type SearchResult = {
  address: string;
  suburb: string;
  salePrice: number;
  pricePosition: 'ABOVE' | 'BELOW' | 'EQUAL';
  description: string;
};

describe('Properties (e2e)', () => {
  let app: INestApplication;
  let server: Server;

  const mockCache = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  } as const;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PropertiesModule],
      providers: [{ provide: CACHE_MANAGER, useValue: mockCache }],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidUnknownValues: true,
      }),
    );
    await app.init();
    server = app.getHttpServer() as unknown as Server;
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /properties creates properties', async () => {
    const p1 = {
      address: 'A',
      suburb: 'X',
      salePrice: 100,
      description: 'A',
    };
    const p2 = {
      address: 'B',
      suburb: 'X',
      salePrice: 300,
      description: 'B',
    };

    const res1: Response = await request(server).post('/properties').send(p1);
    const body1 = res1.body as CreatedProperty;
    expect(res1.status).toBe(201);
    expect(body1.id).toBeDefined();
    expect(body1.address).toBe('A');

    const res2: Response = await request(server).post('/properties').send(p2);
    const body2 = res2.body as CreatedProperty;
    expect(res2.status).toBe(201);
    expect(body2.id).toBeDefined();
    expect(body2.address).toBe('B');
  });

  it('GET /properties?suburb=X returns results with pricePosition relative to avg', async () => {
    const res: Response = await request(server)
      .get('/properties')
      .query({ suburb: 'X' });
    expect(res.status).toBe(200);
    const list: SearchResult[] = res.body as SearchResult[];
    expect(list.length).toBeGreaterThanOrEqual(2);
    const byAddress = new Map(list.map((r) => [r.address, r.pricePosition]));
    expect(byAddress.get('A')).toBe('BELOW');
    expect(byAddress.get('B')).toBe('ABOVE');
  });

  it('GET /properties returns all with required fields', async () => {
    const res: Response = await request(server).get('/properties');
    expect(res.status).toBe(200);
    const list: SearchResult[] = res.body as SearchResult[];
    expect(Array.isArray(list)).toBe(true);
    expect(list[0]).toHaveProperty('address');
    expect(list[0]).toHaveProperty('salePrice');
    expect(list[0]).toHaveProperty('pricePosition');
  });
});
