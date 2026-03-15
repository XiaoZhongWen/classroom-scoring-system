const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  await prisma.scoreRecordOp.deleteMany();
  await prisma.scoreRecord.deleteMany();
  await prisma.classStudent.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.scoreItem.deleteMany();
  await prisma.class.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      { id: 1, role: 'admin', username: 'admin1', name: '系统管理员', phone: '13800000000', passwordHash: '123456', status: 1 },
      { id: 2, role: 'teacher', username: 'teacher1', name: '王老师', phone: '13800000001', passwordHash: '123456', status: 1 },
      { id: 3, role: 'teacher', username: 'teacher2', name: '刘老师', phone: '13800000002', passwordHash: '123456', status: 1 },
      { id: 1001, role: 'student', username: 'student1', name: '张三', studentNo: 'S1001', phone: '13800001001', passwordHash: '123456', status: 1 },
      { id: 1002, role: 'student', username: 'student2', name: '李四', studentNo: 'S1002', phone: '13800001002', passwordHash: '123456', status: 1 },
      { id: 1003, role: 'student', username: 'student3', name: '王五', studentNo: 'S1003', phone: '13800001003', passwordHash: '123456', status: 1 },
      { id: 1004, role: 'student', username: 'student4', name: '赵六', studentNo: 'S1004', phone: '13800001004', passwordHash: '123456', status: 1 },
      { id: 1005, role: 'student', username: 'student5', name: '孙七', studentNo: 'S1005', phone: '13800001005', passwordHash: '123456', status: 1 },
      { id: 1006, role: 'student', username: 'student6', name: '周八', studentNo: 'S1006', phone: '13800001006', passwordHash: '123456', status: 1 },
    ],
  });

  await prisma.course.createMany({
    data: [
      { id: 1, name: '数学', code: 'MATH-G10', description: '高一数学课程' },
      { id: 2, name: '英语', code: 'ENG-G10', description: '高一英语课程' },
      { id: 3, name: '物理', code: 'PHY-G8', description: '初二物理课程' },
    ],
  });

  await prisma.class.createMany({
    data: [
      { id: 1, name: '高一(1)班', grade: '高一', teacherId: 2, courseId: 1 },
      { id: 2, name: '高一(2)班', grade: '高一', teacherId: 2, courseId: 2 },
      { id: 3, name: '初二(3)班', grade: '初二', teacherId: 3, courseId: 3 },
    ],
  });

  await prisma.classStudent.createMany({
    data: [
      { classId: 1, studentId: 1001, seatNo: 1 },
      { classId: 1, studentId: 1002, seatNo: 2 },
      { classId: 1, studentId: 1003, seatNo: 3 },
      { classId: 2, studentId: 1004, seatNo: 1 },
      { classId: 2, studentId: 1005, seatNo: 2 },
      { classId: 2, studentId: 1001, seatNo: 3 },
      { classId: 3, studentId: 1006, seatNo: 1 },
      { classId: 3, studentId: 1002, seatNo: 2 },
    ],
  });

  await prisma.lesson.createMany({
    data: [
      { id: 101, classId: 1, title: '数学-第1课时', lessonDate: new Date('2026-03-08T00:00:00.000Z'), periodNo: 1, status: 'finished', createdBy: 2 },
      { id: 102, classId: 1, title: '数学-第2课时', lessonDate: new Date('2026-03-12T00:00:00.000Z'), periodNo: 2, status: 'ongoing', createdBy: 2 },
      { id: 201, classId: 2, title: '英语-第1课时', lessonDate: new Date('2026-03-10T00:00:00.000Z'), periodNo: 1, status: 'ongoing', createdBy: 2 },
      { id: 301, classId: 3, title: '物理-第1课时', lessonDate: new Date('2026-03-11T00:00:00.000Z'), periodNo: 1, status: 'ongoing', createdBy: 3 },
    ],
  });

  await prisma.scoreItem.createMany({
    data: [
      { id: 1, code: 'active_answer', name: '积极回答', defaultScore: 10, itemType: 'classroom', enabled: 1 },
      { id: 2, code: 'classwork_correct', name: '课堂练习正确', defaultScore: 20, itemType: 'exercise', enabled: 1 },
      { id: 3, code: 'homework_correct', name: '课后作业正确', defaultScore: 20, itemType: 'homework', enabled: 1 },
      { id: 4, code: 'homework_completion', name: '作业完成度', defaultScore: 10, itemType: 'homework', enabled: 1 },
    ],
  });

  await prisma.scoreRecord.createMany({
    data: [
      { classId: 1, lessonId: 101, studentId: 1001, scoreItemId: 1, score: 10, quantity: 1, source: 'manual', createdBy: 2, remark: '上节课主动举手' },
      { classId: 1, lessonId: 101, studentId: 1001, scoreItemId: 2, score: 40, quantity: 2, source: 'manual', createdBy: 2, remark: '练习题答对两题' },
      { classId: 1, lessonId: 101, studentId: 1002, scoreItemId: 2, score: 20, quantity: 1, source: 'manual', createdBy: 2, remark: '答对一题' },
      { classId: 1, lessonId: 101, studentId: 1002, scoreItemId: 4, score: 10, quantity: 1, source: 'manual', createdBy: 2, remark: '作业完成' },
      { classId: 1, lessonId: 101, studentId: 1003, scoreItemId: 3, score: 40, quantity: 2, source: 'manual', createdBy: 2, remark: '作业答对两题' },
      { classId: 1, lessonId: 102, studentId: 1001, scoreItemId: 1, score: 10, quantity: 1, source: 'manual', createdBy: 2, remark: '本节课积极回答' },
      { classId: 1, lessonId: 102, studentId: 1003, scoreItemId: 2, score: 20, quantity: 1, source: 'manual', createdBy: 2, remark: '课堂练习正确' },
      { classId: 2, lessonId: 201, studentId: 1004, scoreItemId: 1, score: 10, quantity: 1, source: 'manual', createdBy: 2, remark: '英语课参与' },
      { classId: 2, lessonId: 201, studentId: 1005, scoreItemId: 4, score: 10, quantity: 1, source: 'manual', createdBy: 2, remark: '作业完成度良好' },
      { classId: 2, lessonId: 201, studentId: 1001, scoreItemId: 3, score: 20, quantity: 1, source: 'manual', createdBy: 2, remark: '作业正确一题' },
      { classId: 3, lessonId: 301, studentId: 1006, scoreItemId: 2, score: 20, quantity: 1, source: 'manual', createdBy: 3, remark: '物理课堂练习' },
      { classId: 3, lessonId: 301, studentId: 1002, scoreItemId: 1, score: 10, quantity: 1, source: 'manual', createdBy: 3, remark: '发言积极' },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
