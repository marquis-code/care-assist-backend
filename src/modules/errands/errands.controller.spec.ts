import { Test, TestingModule } from '@nestjs/testing';
import { ErrandsController } from './errands.controller';

describe('ErrandsController', () => {
  let controller: ErrandsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ErrandsController],
    }).compile();

    controller = module.get<ErrandsController>(ErrandsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
