import { Test, TestingModule } from '@nestjs/testing';
import { AiAnalyzerService } from './analyzer.service';

describe('AiAnalyzerService', () => {
  let service: AiAnalyzerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AiAnalyzerService],
    }).compile();

    service = module.get<AiAnalyzerService>(AiAnalyzerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should throw error for unimplemented method', async () => {
    await expect(service.analyzePost('test')).rejects.toThrow(
      'Method not implemented.',
    );
  });
});
