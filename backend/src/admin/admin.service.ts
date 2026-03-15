import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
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
import { UpdateLessonDto as LessonUpdateDto } from '../dto/update-lesson.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard() {
    const [teacherCount, studentCount, courseCount, classCount, lessonCount, teachers, students, courses, classes] =
      await Promise.all([
        this.prisma.user.count({ where: { role: 'teacher', status: 1 } }),
        this.prisma.user.count({ where: { role: 'student', status: 1 } }),
        this.prisma.course.count(),
        this.prisma.class.count(),
        this.prisma.lesson.count(),
        this.prisma.user.findMany({
          where: { role: 'teacher', status: 1 },
          orderBy: { id: 'asc' },
        }),
        this.prisma.user.findMany({
          where: { role: 'student', status: 1 },
          orderBy: { id: 'asc' },
        }),
        this.prisma.course.findMany({
          orderBy: { id: 'asc' },
        }),
        this.prisma.class.findMany({
          include: {
            teacher: true,
            course: true,
          },
          orderBy: { id: 'asc' },
        }),
      ]);

    return {
      summary: {
        teacherCount,
        studentCount,
        courseCount,
        classCount,
        lessonCount,
      },
      options: {
        teachers: teachers.map((item) => this.mapUser(item)),
        students: students.map((item) => this.mapUser(item)),
        courses,
        classes: classes.map((item) => ({
          id: item.id,
          name: item.name,
          grade: item.grade,
          teacherId: item.teacherId,
          teacherName: item.teacher.name,
          courseId: item.courseId,
          courseName: item.course.name,
        })),
      },
    };
  }

  async getTeachers(page: number, pageSize: number, status?: string) {
    const pagination = this.normalizePagination(page, pageSize);
    const where = {
      role: 'teacher' as const,
      ...(status === '0' || status === '1' ? { status: Number(status) } : {}),
    };
    const [total, items] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { id: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
    ]);

    return this.buildPage(items.map((item) => this.mapUser(item)), total, pagination);
  }

  async getStudents(page: number, pageSize: number, status?: string) {
    const pagination = this.normalizePagination(page, pageSize);
    const where = {
      role: 'student' as const,
      ...(status === '0' || status === '1' ? { status: Number(status) } : {}),
    };
    const [total, items] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { id: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
    ]);

    return this.buildPage(items.map((item) => this.mapUser(item)), total, pagination);
  }

  async getCourses(page: number, pageSize: number) {
    const pagination = this.normalizePagination(page, pageSize);
    const [total, items] = await Promise.all([
      this.prisma.course.count(),
      this.prisma.course.findMany({
        orderBy: { id: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
    ]);

    return this.buildPage(items, total, pagination);
  }

  async getClasses(page: number, pageSize: number) {
    const pagination = this.normalizePagination(page, pageSize);
    const [total, items] = await Promise.all([
      this.prisma.class.count(),
      this.prisma.class.findMany({
        include: {
          teacher: true,
          course: true,
          students: { include: { student: true } },
          lessons: true,
        },
        orderBy: { id: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
    ]);

    return this.buildPage(
      items.map((item) => ({
        id: item.id,
        name: item.name,
        grade: item.grade,
        teacherId: item.teacherId,
        teacherName: item.teacher.name,
        courseId: item.courseId,
        courseName: item.course.name,
        studentIds: item.students.map((row) => row.studentId),
        studentNames: item.students.map((row) => row.student.name),
        studentCount: item.students.length,
        lessonCount: item.lessons.length,
      })),
      total,
      pagination,
    );
  }

  async getLessons(page: number, pageSize: number, classId?: number) {
    const pagination = this.normalizePagination(page, pageSize);
    const where = classId ? { classId } : undefined;
    const [total, items] = await Promise.all([
      this.prisma.lesson.count({ where }),
      this.prisma.lesson.findMany({
        where,
        include: { class: { include: { course: true, teacher: true } }, creator: true },
        orderBy: [{ lessonDate: 'desc' }, { id: 'desc' }],
        skip: pagination.skip,
        take: pagination.take,
      }),
    ]);

    return this.buildPage(
      items.map((item) => ({
        id: item.id,
        classId: item.classId,
        className: item.class.name,
        courseName: item.class.course.name,
        teacherName: item.class.teacher.name,
        title: item.title,
        lessonDate: item.lessonDate,
        periodNo: item.periodNo,
        status: item.status,
        createdByName: item.creator.name,
      })),
      total,
      pagination,
    );
  }

  async createTeacher(body: CreateTeacherDto) {
    return this.prisma.user.create({
      data: {
        role: 'teacher',
        username: body.username,
        name: body.name,
        phone: body.phone,
        passwordHash: body.password,
        status: 1,
      },
    });
  }

  async updateTeacher(id: number, body: UpdateTeacherDto) {
    await this.ensureUserRole(id, 'teacher');
    return this.prisma.user.update({
      where: { id },
      data: {
        username: body.username,
        name: body.name,
        phone: body.phone,
        ...(body.password ? { passwordHash: body.password } : {}),
      },
    });
  }

  async deleteTeacher(id: number) {
    await this.ensureUserRole(id, 'teacher');
    return this.prisma.user.update({
      where: { id },
      data: { status: 0 },
    });
  }

  async createStudent(body: CreateStudentDto) {
    return this.prisma.user.create({
      data: {
        role: 'student',
        username: body.username,
        name: body.name,
        studentNo: body.studentNo,
        phone: body.phone,
        passwordHash: body.password,
        status: 1,
      },
    });
  }

  async updateStudent(id: number, body: UpdateStudentDto) {
    await this.ensureUserRole(id, 'student');
    return this.prisma.user.update({
      where: { id },
      data: {
        username: body.username,
        name: body.name,
        studentNo: body.studentNo,
        phone: body.phone,
        ...(body.password ? { passwordHash: body.password } : {}),
      },
    });
  }

  async deleteStudent(id: number) {
    await this.ensureUserRole(id, 'student');
    return this.prisma.user.update({
      where: { id },
      data: { status: 0 },
    });
  }

  async createCourse(body: CreateCourseDto) {
    return this.prisma.course.create({
      data: {
        name: body.name,
        code: body.code,
        description: body.description,
      },
    });
  }

  async updateCourse(id: number, body: UpdateCourseDto) {
    await this.ensureCourse(id);
    return this.prisma.course.update({
      where: { id },
      data: {
        name: body.name,
        code: body.code,
        description: body.description,
      },
    });
  }

  async deleteCourse(id: number) {
    await this.ensureCourse(id);
    const inUseCount = await this.prisma.class.count({ where: { courseId: id } });
    if (inUseCount > 0) {
      throw new BadRequestException('该课程仍被班级使用，请先修改班级课程后再删除');
    }
    return this.prisma.course.delete({ where: { id } });
  }

  async createClass(body: CreateClassDto) {
    await this.ensureUserRole(body.teacherId, 'teacher');
    await this.ensureCourse(body.courseId);
    await this.ensureStudents(body.studentIds);

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.class.create({
        data: {
          name: body.name,
          grade: body.grade,
          teacherId: body.teacherId,
          courseId: body.courseId,
        },
      });

      await tx.classStudent.createMany({
        data: body.studentIds.map((studentId, index) => ({
          classId: created.id,
          studentId,
          seatNo: index + 1,
        })),
      });

      return created;
    });
  }

  async updateClass(id: number, body: UpdateClassDto) {
    await this.ensureClass(id);
    if (body.teacherId) {
      await this.ensureUserRole(body.teacherId, 'teacher');
    }
    if (body.courseId) {
      await this.ensureCourse(body.courseId);
    }
    if (body.studentIds) {
      await this.ensureStudents(body.studentIds);
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.class.update({
        where: { id },
        data: {
          name: body.name,
          grade: body.grade,
          teacherId: body.teacherId,
          courseId: body.courseId,
        },
      });

      if (body.studentIds) {
        await tx.classStudent.deleteMany({ where: { classId: id } });
        if (body.studentIds.length) {
          await tx.classStudent.createMany({
            data: body.studentIds.map((studentId, index) => ({
              classId: id,
              studentId,
              seatNo: index + 1,
            })),
          });
        }
      }

      return updated;
    });
  }

  async deleteClass(id: number) {
    await this.ensureClass(id);
    return this.prisma.$transaction(async (tx) => {
      const lessons = await tx.lesson.findMany({
        where: { classId: id },
        select: { id: true },
      });
      const lessonIds = lessons.map((item) => item.id);

      if (lessonIds.length) {
        await tx.scoreRecordOp.deleteMany({
          where: { scoreRecord: { classId: id } },
        });
        await tx.scoreRecord.deleteMany({ where: { classId: id } });
        await tx.lesson.deleteMany({ where: { classId: id } });
      }

      await tx.classStudent.deleteMany({ where: { classId: id } });
      return tx.class.delete({ where: { id } });
    });
  }

  async createLesson(classId: number, body: CreateLessonDto, operatorId: number) {
    const classInfo = await this.prisma.class.findUnique({ where: { id: classId } });
    if (!classInfo) {
      throw new NotFoundException('班级不存在');
    }

    return this.prisma.lesson.create({
      data: {
        classId,
        title: body.title,
        lessonDate: new Date(body.lessonDate),
        periodNo: body.periodNo,
        status: 'draft',
        createdBy: operatorId,
      },
    });
  }

  async updateLesson(id: number, body: LessonUpdateDto) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id } });
    if (!lesson) {
      throw new NotFoundException('课次不存在');
    }

    return this.prisma.lesson.update({
      where: { id },
      data: {
        title: body.title,
        lessonDate: body.lessonDate ? new Date(body.lessonDate) : undefined,
        periodNo: body.periodNo,
        status: body.status,
      },
    });
  }

  async deleteLesson(id: number) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id } });
    if (!lesson) {
      throw new NotFoundException('课次不存在');
    }

    return this.prisma.$transaction(async (tx) => {
      const records = await tx.scoreRecord.findMany({
        where: { lessonId: id },
        select: { id: true },
      });
      const recordIds = records.map((item) => item.id);

      if (recordIds.length) {
        await tx.scoreRecordOp.deleteMany({
          where: { scoreRecordId: { in: recordIds } },
        });
        await tx.scoreRecord.deleteMany({ where: { lessonId: id } });
      }

      return tx.lesson.delete({ where: { id } });
    });
  }

  private async ensureUserRole(id: number, role: 'teacher' | 'student') {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || user.role !== role || user.status !== 1) {
      throw new NotFoundException(`${role === 'teacher' ? '教师' : '学生'}不存在`);
    }
    return user;
  }

  private async ensureCourse(id: number) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) {
      throw new NotFoundException('课程不存在');
    }
    return course;
  }

  private async ensureClass(id: number) {
    const classInfo = await this.prisma.class.findUnique({ where: { id } });
    if (!classInfo) {
      throw new NotFoundException('班级不存在');
    }
    return classInfo;
  }

  private async ensureStudents(studentIds: number[]) {
    const students = await this.prisma.user.findMany({
      where: {
        id: { in: studentIds },
        role: 'student',
        status: 1,
      },
      select: { id: true },
    });

    if (students.length !== studentIds.length) {
      throw new NotFoundException('存在无效的学生选择');
    }
  }

  private mapUser(item: {
    id: number;
    username: string;
    name: string;
    phone: string | null;
    studentNo: string | null;
    wxOpenid: string | null;
    wxUnionid: string | null;
    status?: number;
  }) {
    return {
      id: item.id,
      username: item.username,
      name: item.name,
      phone: item.phone,
      studentNo: item.studentNo,
      wxBound: Boolean(item.wxOpenid || item.wxUnionid),
      status: item.status ?? 1,
    };
  }

  private normalizePagination(page: number, pageSize: number) {
    const safePage = Number.isFinite(page) && page > 0 ? page : 1;
    const safePageSize = Number.isFinite(pageSize) ? Math.min(Math.max(pageSize, 1), 20) : 8;
    return {
      page: safePage,
      pageSize: safePageSize,
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
    };
  }

  private buildPage<T>(
    items: T[],
    total: number,
    pagination: { page: number; pageSize: number },
  ) {
    return {
      items,
      total,
      page: pagination.page,
      pageSize: pagination.pageSize,
      totalPages: Math.max(1, Math.ceil(total / pagination.pageSize)),
    };
  }
}
