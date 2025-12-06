import { Test, TestingModule } from '@nestjs/testing';
import { RfpController } from './rfp.controller';

describe('RfpController', () => {
  let controller: RfpController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RfpController],
    }).compile();

    controller = module.get<RfpController>(RfpController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
