import { Test, TestingModule } from '@nestjs/testing';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';

describe('PropertiesController', () => {
  let controller: PropertiesController;

  const mockService: Partial<PropertiesService> = {
    addProperty: jest
      .fn()
      .mockImplementation((dto) => ({
        id: '1',
        createdAt: new Date(),
        ...dto,
      })),
    search: jest.fn().mockReturnValue([]),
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

  it('POST /properties -> delegates to service.addProperty', () => {
    const dto = { address: 'A', suburb: 'X', salePrice: 100, description: 'A' };
    const result = controller.create(dto as any);
    expect(mockService.addProperty).toHaveBeenCalledWith(dto);
    expect(result.id).toBeDefined();
  });

  it('GET /properties -> delegates to service.search', () => {
    const result = controller.search({ suburb: 'X' } as any);
    expect(mockService.search).toHaveBeenCalledWith({ suburb: 'X' });
    expect(result).toEqual([]);
  });
});
