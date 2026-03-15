import { IsDateString, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateLessonDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsDateString()
  lessonDate!: string;

  @IsInt()
  @Min(1)
  periodNo!: number;
}
