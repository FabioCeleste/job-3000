import {
  IsString,
  IsNotEmpty,
  IsUrl,
  MinLength,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PostStatus } from './update-post-status.dto';

export class CreatePostDto {
  @ApiProperty({ example: 'John Doe', description: 'Nome do autor do post' })
  @IsString()
  @IsNotEmpty()
  author: string;

  @ApiProperty({
    example: 'Excited to share...',
    minLength: 10,
    description: 'Conteúdo do post (mínimo 10 caracteres)',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  content: string;

  @ApiProperty({
    example: 'AWAITING_ANALYSIS',
    enum: PostStatus,
    description: 'Status inicial do post',
  })
  @IsString()
  @IsNotEmpty()
  status: PostStatus;

  @ApiPropertyOptional({
    example: '',
    description: 'Razão da decisão (opcional)',
  })
  @IsString()
  @IsOptional()
  decisionReason?: string;

  @ApiProperty({
    example: '7845612300',
    description: 'Post ID original (ex: LinkedIn)',
  })
  @IsString()
  @IsNotEmpty()
  postId: string;

  @ApiProperty({
    example: 'https://www.linkedin.com/feed/update/...',
    description: 'URL do post original',
  })
  @IsUrl()
  postUrl: string;
}
