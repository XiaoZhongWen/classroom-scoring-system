import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { JwtUser } from '../auth/auth.types';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { StatsService } from './stats.service';

@UseGuards(JwtAuthGuard)
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('lesson/:lessonId/ranking')
  lessonRanking(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Query('scoreItemCode') scoreItemCode: string | undefined,
    @CurrentUser() user: JwtUser,
  ) {
    return this.statsService.lessonRanking(lessonId, user, scoreItemCode);
  }

  @Get('class/:classId/overall-ranking')
  classOverallRanking(
    @Param('classId', ParseIntPipe) classId: number,
    @Query('scoreItemCode') scoreItemCode: string | undefined,
    @CurrentUser() user: JwtUser,
  ) {
    return this.statsService.classOverallRanking(classId, user, scoreItemCode);
  }

  @Get('student/:studentId/breakdown')
  studentBreakdown(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query('lessonId') lessonId: string | undefined,
    @CurrentUser() user: JwtUser,
  ) {
    return this.statsService.studentBreakdown(
      studentId,
      lessonId ? Number(lessonId) : undefined,
      user,
    );
  }

  @Get('student/:studentId/timeline')
  studentTimeline(
    @Param('studentId', ParseIntPipe) studentId: number,
    @CurrentUser() user: JwtUser,
  ) {
    return this.statsService.studentTimeline(studentId, user);
  }
}
