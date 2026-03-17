import { Controller, Get, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ScraperService } from './scraper.service';

@ApiTags('scraping')
@Controller('scraping')
export class ScraperController {
  constructor(private readonly scraperService: ScraperService) {}

  @Post('process')
  @ApiOperation({ summary: 'Processar posts pendentes de análise' })
  @ApiResponse({ status: 200, description: 'Processamento concluído com sucesso' })
  @ApiResponse({ status: 500, description: 'Erro no processamento' })
  async triggerScraping(): Promise<any> {
    return this.scraperService.processPosts();
  }

  @Get('linkedin')
  @ApiOperation({ summary: 'Iniciar scraping do LinkedIn e obter status' })
  @ApiResponse({ status: 200, description: 'Scraping concluído com posts extraídos', schema: { example: { status: 'open', posts: [] } } })
  @ApiResponse({ status: 500, description: 'Erro durante o scraping', schema: { example: { status: 'closed', error: "string" } } })
  async getStatus(): Promise<any> {
    return await this.scraperService.triggerScrapping();
  }
}
