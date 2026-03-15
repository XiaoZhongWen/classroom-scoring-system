import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateScoreRecordDto {
  @IsInt()
  @Min(1)
  classId!: number;

  @IsInt()
  @Min(1)
  lessonId!: number;

  @IsInt()
  @Min(1)
  studentId!: number;

  @IsString()
  @IsNotEmpty()
  scoreItemCode!: string;

  @IsOptional()
  @IsInt()
  score?: number;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsString()
  remark?: string;
}
