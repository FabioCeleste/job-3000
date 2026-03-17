import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum PostStatus {
  AWAITING_ANALYSIS = 'AWAITING_ANALYSIS',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class UpdatePostStatusDto {
  @ApiPropertyOptional({
    example: 'AWAITING_ANALYSIS',
    enum: PostStatus,
    description: 'Novo status do post',
  })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({
    example: 'Meets all criteria: React position, Remote work',
    description: 'Razão da decisão (APPROVED) ou motivo da rejeição',
  })
  @IsOptional()
  @IsString()
  decisionReason?: string;
}
