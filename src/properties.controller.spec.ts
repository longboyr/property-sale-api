import { Test, TestingModule } from '@nestjs/testing';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';

describe('PropertiesController', () => {
  let controller: PropertiesController;

  const mockService: Partial<PropertiesService> = {
    addProperty: jest.fn().mockImplementation(async (dto) => ({
      id: '1',
      createdAt: new Date(),
      ...dto,
    })),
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
    const dto = { address: 'A', suburb: 'X', salePrice: 100, description: 'A' };
    const result = await controller.create(dto as any);
    expect(mockService.addProperty).toHaveBeenCalledWith(dto);
    expect(result.id).toBeDefined();
  });

  it('GET /properties -> delegates to service.search', async () => {
    const result = await controller.search({ suburb: 'X' } as any);
    expect(mockService.search).toHaveBeenCalledWith({ suburb: 'X' });
    expect(result).toEqual([]);
  });
});
