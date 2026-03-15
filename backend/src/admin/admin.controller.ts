import {
  Body,
  Controller,
  DefaultValuePipe,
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
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import {
  CreateClassDto,
  CreateCourseDto,
  CreateStudentDto,
  CreateTeacherDto,
  UpdateClassDto,
  UpdateCourseDto,
  UpdateStudentDto,
  UpdateTeacherDto,
} from '../dto/admin.dto';
import { CreateLessonDto } from '../dto/create-lesson.dto';
import { UpdateLessonDto } from '../dto/update-lesson.dto';
import { AdminService } from './admin.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('teachers')
  getTeachers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(8), ParseIntPipe) pageSize: number,
    @Query('status') status?: string,
  ) {
    return this.adminService.getTeachers(page, pageSize, status);
  }

  @Post('teachers')
  createTeacher(@Body() body: CreateTeacherDto) {
    return this.adminService.createTeacher(body);
  }

  @Put('teachers/:id')
  updateTeacher(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateTeacherDto,
  ) {
    return this.adminService.updateTeacher(id, body);
  }

  @Delete('teachers/:id')
  deleteTeacher(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteTeacher(id);
  }

  @Get('students')
  getStudents(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(8), ParseIntPipe) pageSize: number,
    @Query('status') status?: string,
  ) {
    return this.adminService.getStudents(page, pageSize, status);
  }

  @Post('students')
  createStudent(@Body() body: CreateStudentDto) {
    return this.adminService.createStudent(body);
  }

  @Put('students/:id')
  updateStudent(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateStudentDto,
  ) {
    return this.adminService.updateStudent(id, body);
  }

  @Delete('students/:id')
  deleteStudent(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteStudent(id);
  }

  @Get('courses')
  getCourses(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(8), ParseIntPipe) pageSize: number,
  ) {
    return this.adminService.getCourses(page, pageSize);
  }

  @Post('courses')
  createCourse(@Body() body: CreateCourseDto) {
    return this.adminService.createCourse(body);
  }

  @Put('courses/:id')
  updateCourse(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCourseDto,
  ) {
    return this.adminService.updateCourse(id, body);
  }

  @Delete('courses/:id')
  deleteCourse(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteCourse(id);
  }

  @Get('classes')
  getClasses(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(8), ParseIntPipe) pageSize: number,
  ) {
    return this.adminService.getClasses(page, pageSize);
  }

  @Post('classes')
  createClass(@Body() body: CreateClassDto) {
    return this.adminService.createClass(body);
  }

  @Put('classes/:id')
  updateClass(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateClassDto,
  ) {
    return this.adminService.updateClass(id, body);
  }

  @Delete('classes/:id')
  deleteClass(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteClass(id);
  }

  @Get('lessons')
  getLessons(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(8), ParseIntPipe) pageSize: number,
    @Query('classId') classId?: string,
  ) {
    return this.adminService.getLessons(page, pageSize, classId ? Number(classId) : undefined);
  }

  @Post('classes/:classId/lessons')
  createLesson(
    @Param('classId', ParseIntPipe) classId: number,
    @Body() body: CreateLessonDto,
    @CurrentUser() user: JwtUser,
  ) {
    return this.adminService.createLesson(classId, body, user.sub);
  }

  @Put('lessons/:id')
  updateLesson(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateLessonDto,
  ) {
    return this.adminService.updateLesson(id, body);
  }

  @Delete('lessons/:id')
  deleteLesson(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteLesson(id);
  }
}
