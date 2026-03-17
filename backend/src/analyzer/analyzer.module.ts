import { Module } from '@nestjs/common';
import { AiAnalyzerService } from './analyzer.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [AiAnalyzerService],
  exports: [AiAnalyzerService],
})
export class AnalyzerModule {}
