import { Test, TestingModule } from '@nestjs/testing';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';
import type { CreatePropertyDto } from './properties/dto/create-property.dto';
import type { SearchPropertiesDto } from './properties/dto/search-properties.dto';

describe('PropertiesController', () => {
  let controller: PropertiesController;

  const mockService: Partial<PropertiesService> = {
    addProperty: jest.fn().mockResolvedValue({
      id: '1',
      createdAt: new Date(),
      address: 'A',
      suburb: 'X',
      salePrice: 100,
      description: 'A',
    }),
    search: jest.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertiesController],
      providers: [{ provide: PropertiesService, useValue: mockService }],
    }).compile();

    controller = module.get<PropertiesController>(PropertiesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('POST /properties -> delegates to service.addProperty', async () => {
    const dto: CreatePropertyDto = {
      address: 'A',
      suburb: 'X',
      salePrice: 100,
      description: 'A',
    };
    const result = await controller.create(dto);
    expect(mockService.addProperty).toHaveBeenCalledWith(dto);
    expect(result.id).toBeDefined();
  });

  it('GET /properties -> delegates to service.search', async () => {
    const q: SearchPropertiesDto = { suburb: 'X' };
    const result = await controller.search(q);
    expect(mockService.search).toHaveBeenCalledWith(q);
    expect(result).toEqual([]);
  });
});
