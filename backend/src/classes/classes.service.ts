import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { JwtUser } from '../auth/auth.types';

@Injectable()
export class ClassesService {
  constructor(private readonly prisma: PrismaService) {}

  async listClasses(user: JwtUser) {
    if (user.role === 'teacher') {
      const classes = await this.prisma.class.findMany({
        where: { teacherId: user.sub },
        include: { teacher: true, course: true, students: true, lessons: true },
        orderBy: { id: 'asc' },
      });
      return classes.map((item) => ({
        id: item.id,
        name: item.name,
        grade: item.grade,
        teacherId: item.teacherId,
        teacherName: item.teacher.name,
        courseId: item.courseId,
        courseName: item.course.name,
        studentCount: item.students.length,
        lessonCount: item.lessons.length,
      }));
    }

    if (user.role === 'student') {
      const rows = await this.prisma.classStudent.findMany({
        where: { studentId: user.sub },
        include: {
          class: {
            include: { teacher: true, course: true, students: true, lessons: true },
          },
        },
      });
      return rows.map((row) => ({
        id: row.class.id,
        name: row.class.name,
        grade: row.class.grade,
        teacherId: row.class.teacherId,
        teacherName: row.class.teacher.name,
        courseId: row.class.courseId,
        courseName: row.class.course.name,
        studentCount: row.class.students.length,
        lessonCount: row.class.lessons.length,
      }));
    }

    const classes = await this.prisma.class.findMany({
      include: { teacher: true, course: true, students: true, lessons: true },
      orderBy: { id: 'asc' },
    });
    return classes.map((item) => ({
      id: item.id,
      name: item.name,
      grade: item.grade,
      teacherId: item.teacherId,
      teacherName: item.teacher.name,
      courseId: item.courseId,
      courseName: item.course.name,
      studentCount: item.students.length,
      lessonCount: item.lessons.length,
    }));
  }

  async listStudents(classId: number, user: JwtUser) {
    await this.assertClassAccess(classId, user);

    const rows = await this.prisma.classStudent.findMany({
      where: { classId },
      include: {
        student: true,
      },
      orderBy: { id: 'asc' },
    });

    const totals = await this.prisma.scoreRecord.groupBy({
      by: ['studentId'],
      where: {
        classId,
        isDeleted: 0,
      },
      _sum: { score: true },
    });

    const scoreMap = new Map(totals.map((item) => [item.studentId.toString(), item._sum.score || 0]));

    return {
      classId,
      students: rows.map((row) => ({
        id: row.student.id,
        name: row.student.name,
        studentNo: row.student.studentNo,
        totalScore: scoreMap.get(String(row.student.id)) || 0,
      })),
    };
  }

  async assertClassAccess(classId: number, user: JwtUser): Promise<void> {
    const classInfo = await this.prisma.class.findUnique({ where: { id: classId } });
    if (!classInfo) {
      throw new NotFoundException('班级不存在');
    }

    if (user.role === 'admin') {
      return;
    }

    if (user.role === 'teacher' && classInfo.teacherId === user.sub) {
      return;
    }

    if (user.role === 'student') {
      const relation = await this.prisma.classStudent.findUnique({
        where: {
          classId_studentId: {
            classId,
            studentId: user.sub,
          },
        },
      });
      if (relation) {
        return;
      }
    }

    throw new ForbiddenException('无权访问该班级');
  }
}
