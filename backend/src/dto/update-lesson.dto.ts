import { IsDateString, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateLessonDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsDateString()
  lessonDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  periodNo?: number;

  @IsOptional()
  @IsString()
  @IsIn(['draft', 'ongoing', 'finished'])
  status?: string;
}
