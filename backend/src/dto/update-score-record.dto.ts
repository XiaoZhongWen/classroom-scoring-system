import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateScoreRecordDto {
  @IsOptional()
  @IsInt()
  score?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsString()
  remark?: string;
}
