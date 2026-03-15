import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtUser } from '../auth/auth.types';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CreateLessonDto } from '../dto/create-lesson.dto';
import { LessonsService } from './lessons.service';

@UseGuards(JwtAuthGuard)
@Controller('classes/:classId/lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  createLesson(
    @Param('classId', ParseIntPipe) classId: number,
    @Body() body: CreateLessonDto,
    @CurrentUser() user: JwtUser,
  ) {
    return this.lessonsService.createLesson(classId, body, user);
  }

  @Get()
  listLessons(
    @Param('classId', ParseIntPipe) classId: number,
    @CurrentUser() user: JwtUser,
  ) {
    return this.lessonsService.listLessons(classId, user);
  }
}
