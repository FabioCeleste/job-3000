import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum JobStage {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  APPROVED = 'APPROVED',
}

export class UpdateJobStageDto {
  @ApiProperty({
    description:
      'Novo stage para o job (DRAFT, SENT, INTERVIEW_SCHEDULED ou APPROVED)',
    example: 'SENT',
    enum: JobStage,
  })
  @IsOptional()
  @IsEnum(JobStage)
  stage?: JobStage;
}
