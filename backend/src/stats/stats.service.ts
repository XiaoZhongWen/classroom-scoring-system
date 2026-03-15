import { Injectable } from '@nestjs/common';
import { JwtUser } from '../auth/auth.types';
import { ClassesService } from '../classes/classes.service';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class StatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly classesService: ClassesService,
  ) {}

  async lessonRanking(lessonId: number, user: JwtUser, scoreItemCode?: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) {
      return { lessonId, xAxis: [], series: [] };
    }

    await this.classesService.assertClassAccess(lesson.classId, user);

    const scoreItem = scoreItemCode
      ? await this.prisma.scoreItem.findUnique({ where: { code: scoreItemCode } })
      : null;
    const grouped = await this.prisma.scoreRecord.groupBy({
      by: ['studentId'],
      where: {
        lessonId,
        isDeleted: 0,
        ...(scoreItem ? { scoreItemId: scoreItem.id } : {}),
      },
      _sum: { score: true },
      orderBy: { _sum: { score: 'desc' } },
    });

    const [classStudents, students] = await Promise.all([
      this.prisma.classStudent.findMany({
        where: { classId: lesson.classId },
        orderBy: { seatNo: 'asc' },
      }),
      this.prisma.user.findMany({
        where: {
          id: {
            in: (await this.prisma.classStudent.findMany({
              where: { classId: lesson.classId },
              select: { studentId: true },
            })).map((item) => item.studentId),
          },
        },
      }),
    ]);
    const nameMap = new Map(students.map((s) => [s.id, s.name]));
    const scoreMap = new Map(grouped.map((item) => [item.studentId, item._sum.score || 0]));
    const ranked = classStudents
      .map((row) => ({
        studentId: row.studentId,
        name: nameMap.get(row.studentId) || `学生${row.studentId}`,
        score: scoreMap.get(row.studentId) || 0,
        seatNo: row.seatNo || 0,
      }))
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return a.seatNo - b.seatNo;
      });

    return {
      lessonId,
      scoreItemCode: scoreItemCode || null,
      xAxis: ranked.map((item) => item.name),
      series: ranked.map((item) => item.score),
      studentIds: ranked.map((item) => item.studentId),
    };
  }

  async classOverallRanking(classId: number, user: JwtUser, scoreItemCode?: string) {
    await this.classesService.assertClassAccess(classId, user);

    const scoreItem = scoreItemCode
      ? await this.prisma.scoreItem.findUnique({ where: { code: scoreItemCode } })
      : null;

    const grouped = await this.prisma.scoreRecord.groupBy({
      by: ['studentId'],
      where: {
        classId,
        isDeleted: 0,
        ...(scoreItem ? { scoreItemId: scoreItem.id } : {}),
      },
      _sum: { score: true },
      orderBy: { _sum: { score: 'desc' } },
    });

    const [classStudents, students] = await Promise.all([
      this.prisma.classStudent.findMany({
        where: { classId },
        orderBy: { seatNo: 'asc' },
      }),
      this.prisma.classStudent.findMany({
        where: { classId },
        include: { student: true },
        orderBy: { seatNo: 'asc' },
      }),
    ]);
    const nameMap = new Map(students.map((row) => [row.studentId, row.student.name]));
    const scoreMap = new Map(grouped.map((item) => [item.studentId, item._sum.score || 0]));
    const ranked = classStudents
      .map((row) => ({
        studentId: row.studentId,
        name: nameMap.get(row.studentId) || `学生${row.studentId}`,
        score: scoreMap.get(row.studentId) || 0,
        seatNo: row.seatNo || 0,
      }))
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return a.seatNo - b.seatNo;
      });

    return {
      classId,
      scoreItemCode: scoreItemCode || null,
      xAxis: ranked.map((item) => item.name),
      series: ranked.map((item) => item.score),
      studentIds: ranked.map((item) => item.studentId),
    };
  }

  async studentBreakdown(studentId: number, lessonId: number | undefined, user: JwtUser) {
    if (user.role === 'student' && user.sub !== studentId) {
      return { studentId, lessonId: lessonId || null, items: [] };
    }

    const whereClause = {
      studentId,
      isDeleted: 0,
      ...(lessonId ? { lessonId } : {}),
    };

    const records = await this.prisma.scoreRecord.findMany({
      where: whereClause,
      include: { scoreItem: true, class: true },
    });

    if (records.length === 0) {
      return { studentId, lessonId: lessonId || null, items: [] };
    }

    await this.classesService.assertClassAccess(records[0].classId, user);

    const map = new Map<string, number>();
    records.forEach((record) => {
      const key = record.scoreItem.name;
      map.set(key, (map.get(key) || 0) + record.score);
    });

    return {
      studentId,
      lessonId: lessonId || null,
      items: Array.from(map.entries()).map(([name, value]) => ({ name, value })),
    };
  }

  async studentTimeline(studentId: number, user: JwtUser) {
    if (user.role === 'student' && user.sub !== studentId) {
      return { studentId, points: [] };
    }

    const grouped = await this.prisma.scoreRecord.groupBy({
      by: ['lessonId'],
      where: { studentId, isDeleted: 0 },
      _sum: { score: true },
      orderBy: { lessonId: 'asc' },
    });

    const lessonIds = grouped.map((g) => g.lessonId);
    const lessons = await this.prisma.lesson.findMany({ where: { id: { in: lessonIds } } });

    if (lessons[0]) {
      await this.classesService.assertClassAccess(lessons[0].classId, user);
    }

    const lessonMap = new Map(lessons.map((l) => [l.id.toString(), l.title]));

    return {
      studentId,
      points: grouped.map((g) => ({
        lessonTitle: lessonMap.get(String(g.lessonId)) || `课次${g.lessonId}`,
        score: g._sum.score || 0,
      })),
    };
  }
}
