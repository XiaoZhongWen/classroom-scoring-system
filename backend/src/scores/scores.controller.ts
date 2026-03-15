import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtUser } from '../auth/auth.types';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { CreateScoreRecordDto } from '../dto/create-score-record.dto';
import { UpdateScoreRecordDto } from '../dto/update-score-record.dto';
import { ScoresService } from './scores.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('scores')
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  @Get('records')
  listRecords(
    @Query('classId') classId: string | undefined,
    @Query('lessonId') lessonId: string | undefined,
    @Query('studentId') studentId: string | undefined,
    @Query('limit') limit: string | undefined,
    @CurrentUser() user: JwtUser,
  ) {
    return this.scoresService.listRecords(
      {
        classId: classId ? Number(classId) : undefined,
        lessonId: lessonId ? Number(lessonId) : undefined,
        studentId: studentId ? Number(studentId) : undefined,
        limit: limit ? Number(limit) : undefined,
      },
      user,
    );
  }

  @Post('record')
  createRecord(@Body() body: CreateScoreRecordDto, @CurrentUser() user: JwtUser) {
    return this.scoresService.createRecord(body, user);
  }

  @Put('record/:id')
  updateRecord(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateScoreRecordDto,
    @CurrentUser() user: JwtUser,
  ) {
    return this.scoresService.updateRecord(id, body, user);
  }

  @Delete('record/:id')
  deleteRecord(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUser,
  ) {
    return this.scoresService.deleteRecord(id, user);
  }
}
