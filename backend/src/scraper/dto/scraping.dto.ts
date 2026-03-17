import { IsString, IsOptional, IsArray } from 'class-validator';

export class ScraperTriggerDto {
  @IsOptional()
  @IsString()
  keywords?: string;

  @IsOptional()
  @IsString()
  linkedinUrl?: string;
}

export class ScrapeOptionsDto {
  @IsOptional()
  @IsArray()
  excludeKeywords?: string[];

  @IsOptional()
  @IsString()
  take?: string;
}
