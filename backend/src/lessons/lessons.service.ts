import { ForbiddenException, Injectable } from '@nestjs/common';
import { JwtUser } from '../auth/auth.types';
import { CreateLessonDto } from '../dto/create-lesson.dto';
import { ClassesService } from '../classes/classes.service';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class LessonsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly classesService: ClassesService,
  ) {}

  async createLesson(classId: number, body: CreateLessonDto, user: JwtUser) {
    await this.classesService.assertClassAccess(classId, user);

    if (user.role === 'student') {
      throw new ForbiddenException('学生不能创建课次');
    }

    return this.prisma.lesson.create({
      data: {
        classId,
        title: body.title,
        lessonDate: new Date(body.lessonDate),
        periodNo: body.periodNo,
        status: 'draft',
        createdBy: user.sub,
      },
    });
  }

  async listLessons(classId: number, user: JwtUser) {
    await this.classesService.assertClassAccess(classId, user);
    return this.prisma.lesson.findMany({
      where: { classId },
      orderBy: [{ lessonDate: 'desc' }, { periodNo: 'desc' }],
    });
  }
}
