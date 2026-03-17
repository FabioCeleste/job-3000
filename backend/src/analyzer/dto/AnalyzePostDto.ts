import { IsString } from 'class-validator';

export class AnalyzePostDto {
  @IsString()
  content: string;
}
