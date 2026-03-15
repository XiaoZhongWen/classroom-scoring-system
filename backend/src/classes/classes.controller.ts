import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { JwtUser } from '../auth/auth.types';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { ClassesService } from './classes.service';

@UseGuards(JwtAuthGuard)
@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  listClasses(@CurrentUser() user: JwtUser) {
    return this.classesService.listClasses(user);
  }

  @Get(':classId/students')
  listStudents(
    @Param('classId', ParseIntPipe) classId: number,
    @CurrentUser() user: JwtUser,
  ) {
    return this.classesService.listStudents(classId, user);
  }
}
