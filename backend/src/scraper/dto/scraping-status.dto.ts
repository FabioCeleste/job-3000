import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';

export enum PostStatus {
  AWAITING_ANALYSIS = 'AWAITING_ANALYSIS',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class ScrapingStatusDto {
  @IsEnum(PostStatus)
  status: string;

  @IsOptional()
  @IsString()
  currentUrl?: string;

  @IsOptional()
  @IsString()
  pageTitle?: string;

  @IsOptional()
  @IsArray()
  posts?: LinkedInPost[];

  @IsOptional()
  @IsString()
  connectedAt?: string;

  @IsOptional()
  @IsString()
  error?: string;
}

export interface LinkedInPost {
  index: number;
  author: string;
  content: string;
}
