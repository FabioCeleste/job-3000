import {
  IsNumber,
  IsOptional,
  IsEnum,
  IsEmail,
  IsUrl,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateJobDto {
  @ApiProperty({
    description: 'ID do post relacionado',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  postId?: number;

  @ApiProperty({
    description: 'Tipo de contato (EMAIL, LINK ou PHONE)',
    required: false,
    enum: ['EMAIL', 'LINK', 'PHONE'],
    example: 'EMAIL',
  })
  @IsOptional()
  @IsEnum(['EMAIL', 'LINK', 'PHONE'] as const)
  type?: 'EMAIL' | 'LINK' | 'PHONE';

  @ApiProperty({
    description: 'Endereço de email do contato',
    required: false,
    format: 'email',
    example: 'recruiter@empresa.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    description: 'Link de aplicação/vaga',
    required: false,
    format: 'uri',
    example: 'https://careers.company.com/apply?id=123',
  })
  @IsOptional()
  @IsUrl()
  link?: string;

  @ApiProperty({
    description: 'Número de telefone do contato',
    required: false,
    example: '+5511999999999',
  })
  @IsOptional()
  @IsString()
  number?: string;

  @ApiProperty({
    description:
      'Estágio atual do job (DRAFT, SENT, INTERVIEW_SCHEDULED ou APPROVED)',
    required: false,
    enum: ['DRAFT', 'SENT', 'INTERVIEW_SCHEDULED', 'APPROVED'],
    example: 'DRAFT',
  })
  @IsOptional()
  @IsEnum(['DRAFT', 'SENT', 'INTERVIEW_SCHEDULED', 'APPROVED'] as const)
  stage?: 'DRAFT' | 'SENT' | 'INTERVIEW_SCHEDULED' | 'APPROVED';
}
