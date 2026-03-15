import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtUser } from '../auth/auth.types';
import { ClassesService } from '../classes/classes.service';
import { PrismaService } from '../common/prisma.service';
import { CreateScoreRecordDto } from '../dto/create-score-record.dto';
import { UpdateScoreRecordDto } from '../dto/update-score-record.dto';

@Injectable()
export class ScoresService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly classesService: ClassesService,
  ) {}

  async createRecord(body: CreateScoreRecordDto, user: JwtUser) {
    await this.classesService.assertClassAccess(body.classId, user);
    this.assertTeacherRole(user);

    const [lesson, relation, scoreItem] = await Promise.all([
      this.prisma.lesson.findUnique({ where: { id: body.lessonId } }),
      this.prisma.classStudent.findUnique({
        where: {
          classId_studentId: {
            classId: body.classId,
            studentId: body.studentId,
          },
        },
      }),
      this.prisma.scoreItem.findUnique({ where: { code: body.scoreItemCode } }),
    ]);

    if (!lesson || lesson.classId !== body.classId) {
      throw new NotFoundException('课次不存在或不属于该班级');
    }

    if (!relation) {
      throw new NotFoundException('学生不在该班级');
    }

    if (!scoreItem || scoreItem.enabled !== 1) {
      throw new NotFoundException('评分项不存在或已禁用');
    }

    const quantity = body.quantity ?? 1;
    const calculatedScore = body.score ?? scoreItem.defaultScore * quantity;

    const created = await this.prisma.$transaction(async (tx) => {
      const record = await tx.scoreRecord.create({
        data: {
          classId: body.classId,
          lessonId: body.lessonId,
          studentId: body.studentId,
          scoreItemId: scoreItem.id,
          score: calculatedScore,
          quantity,
          source: 'manual',
          remark: body.remark,
          createdBy: user.sub,
        },
      });

      await tx.scoreRecordOp.create({
        data: {
          scoreRecordId: record.id,
          opType: 'create',
          beforeJson: null,
          afterJson: this.toAuditText(record),
          opBy: user.sub,
        },
      });

      return record;
    });

    return created;
  }

  async listRecords(
    filters: {
      classId?: number;
      lessonId?: number;
      studentId?: number;
      limit?: number;
    },
    user: JwtUser,
  ) {
    const whereClause = {
      isDeleted: 0,
      ...(filters.classId ? { classId: filters.classId } : {}),
      ...(filters.lessonId ? { lessonId: filters.lessonId } : {}),
      ...(filters.studentId ? { studentId: filters.studentId } : {}),
    };

    const records = await this.prisma.scoreRecord.findMany({
      where: whereClause,
      include: {
        student: true,
        lesson: true,
        scoreItem: true,
        creator: true,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: filters.limit || 50,
    });

    if (!records.length) {
      return [];
    }

    await this.classesService.assertClassAccess(records[0].classId, user);

    if (user.role === 'student') {
      return records
        .filter((item) => item.studentId === user.sub)
        .map((item) => this.toRecordView(item));
    }

    return records.map((item) => this.toRecordView(item));
  }

  async updateRecord(id: number, body: UpdateScoreRecordDto, user: JwtUser) {
    this.assertTeacherRole(user);

    const existing = await this.prisma.scoreRecord.findUnique({
      where: { id },
    });

    if (!existing || existing.isDeleted === 1) {
      throw new NotFoundException('打分记录不存在');
    }

    await this.classesService.assertClassAccess(existing.classId, user);

    const updated = await this.prisma.scoreRecord.update({
      where: { id },
      data: {
        score: body.score ?? undefined,
        quantity: body.quantity ?? undefined,
        remark: body.remark ?? undefined,
      },
    });

    await this.prisma.scoreRecordOp.create({
      data: {
        scoreRecordId: existing.id,
        opType: 'update',
        beforeJson: this.toAuditText(existing),
        afterJson: this.toAuditText(updated),
        opBy: user.sub,
      },
    });

    return updated;
  }

  async deleteRecord(id: number, user: JwtUser) {
    this.assertTeacherRole(user);

    const existing = await this.prisma.scoreRecord.findUnique({
      where: { id },
    });

    if (!existing || existing.isDeleted === 1) {
      throw new NotFoundException('打分记录不存在');
    }

    await this.classesService.assertClassAccess(existing.classId, user);

    const deleted = await this.prisma.scoreRecord.update({
      where: { id },
      data: { isDeleted: 1 },
    });

    await this.prisma.scoreRecordOp.create({
      data: {
        scoreRecordId: existing.id,
        opType: 'delete',
        beforeJson: this.toAuditText(existing),
        afterJson: this.toAuditText(deleted),
        opBy: user.sub,
      },
    });

    return {
      id,
      deleted: true,
      deletedAt: deleted.updatedAt,
    };
  }

  private assertTeacherRole(user: JwtUser) {
    if (user.role !== 'teacher' && user.role !== 'admin') {
      throw new ForbiddenException('仅老师可执行打分操作');
    }
  }

  private toAuditText(data: {
    id?: number;
    classId?: number;
    lessonId?: number;
    studentId?: number;
    scoreItemId?: number;
    score?: number;
    quantity?: number;
    remark?: string | null;
    createdBy?: number;
    isDeleted?: number;
    updatedAt?: Date;
  }): string {
    const payload = {
      id: data.id,
      classId: data.classId,
      lessonId: data.lessonId,
      studentId: data.studentId,
      scoreItemId: data.scoreItemId,
      score: data.score,
      quantity: data.quantity,
      remark: data.remark ?? null,
      createdBy: data.createdBy,
      isDeleted: data.isDeleted ?? 0,
      updatedAt: data.updatedAt ? data.updatedAt.toISOString() : undefined,
    };
    return JSON.stringify(payload);
  }

  private toRecordView(item: {
    id: number;
    classId: number;
    lessonId: number;
    studentId: number;
    score: number;
    quantity: number;
    remark: string | null;
    createdAt: Date;
    lesson: { title: string };
    student: { name: string };
    scoreItem: { code: string; name: string };
    creator: { name: string };
  }) {
    return {
      id: item.id,
      classId: item.classId,
      lessonId: item.lessonId,
      lessonTitle: item.lesson.title,
      studentId: item.studentId,
      studentName: item.student.name,
      scoreItemCode: item.scoreItem.code,
      scoreItemName: item.scoreItem.name,
      score: item.score,
      quantity: item.quantity,
      remark: item.remark,
      createdBy: item.creator.name,
      createdAt: item.createdAt,
    };
  }
}
