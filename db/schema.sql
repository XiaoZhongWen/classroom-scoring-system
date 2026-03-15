CREATE DATABASE IF NOT EXISTS classroom_scoring DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE classroom_scoring;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role ENUM('admin', 'teacher', 'student') NOT NULL,
  name VARCHAR(50) NOT NULL,
  student_no VARCHAR(50) NULL,
  phone VARCHAR(20) NULL,
  password_hash VARCHAR(255) NULL,
  wx_openid VARCHAR(64) NULL UNIQUE,
  wx_unionid VARCHAR(64) NULL,
  status TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
);

CREATE TABLE IF NOT EXISTS classes (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  grade VARCHAR(50) NOT NULL,
  teacher_id BIGINT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_classes_teacher FOREIGN KEY (teacher_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS class_students (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  class_id BIGINT NOT NULL,
  student_id BIGINT NOT NULL,
  seat_no INT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_class_students_class FOREIGN KEY (class_id) REFERENCES classes(id),
  CONSTRAINT fk_class_students_student FOREIGN KEY (student_id) REFERENCES users(id),
  UNIQUE KEY uk_class_student (class_id, student_id)
);

CREATE TABLE IF NOT EXISTS lessons (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  class_id BIGINT NOT NULL,
  title VARCHAR(100) NOT NULL,
  lesson_date DATE NOT NULL,
  period_no INT NOT NULL,
  status ENUM('draft', 'ongoing', 'finished') NOT NULL DEFAULT 'draft',
  created_by BIGINT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lessons_class FOREIGN KEY (class_id) REFERENCES classes(id),
  CONSTRAINT fk_lessons_creator FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_lessons_class_date (class_id, lesson_date)
);

CREATE TABLE IF NOT EXISTS score_items (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL,
  default_score INT NOT NULL,
  type ENUM('classroom', 'exercise', 'homework') NOT NULL,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS score_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  class_id BIGINT NOT NULL,
  lesson_id BIGINT NOT NULL,
  student_id BIGINT NOT NULL,
  score_item_id BIGINT NOT NULL,
  score INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  source ENUM('manual', 'system') NOT NULL DEFAULT 'manual',
  remark VARCHAR(255) NULL,
  created_by BIGINT NOT NULL,
  is_deleted TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_score_records_class FOREIGN KEY (class_id) REFERENCES classes(id),
  CONSTRAINT fk_score_records_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id),
  CONSTRAINT fk_score_records_student FOREIGN KEY (student_id) REFERENCES users(id),
  CONSTRAINT fk_score_records_item FOREIGN KEY (score_item_id) REFERENCES score_items(id),
  CONSTRAINT fk_score_records_creator FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_score_records_lesson_student (lesson_id, student_id),
  INDEX idx_score_records_class_student (class_id, student_id),
  INDEX idx_score_records_created_at (created_at)
);

CREATE TABLE IF NOT EXISTS score_record_ops (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  score_record_id BIGINT NOT NULL,
  op_type ENUM('create', 'update', 'delete') NOT NULL,
  before_json JSON NULL,
  after_json JSON NULL,
  op_by BIGINT NOT NULL,
  op_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_score_record_ops_record FOREIGN KEY (score_record_id) REFERENCES score_records(id),
  CONSTRAINT fk_score_record_ops_user FOREIGN KEY (op_by) REFERENCES users(id),
  INDEX idx_score_record_ops_record (score_record_id)
);

INSERT INTO score_items (code, name, default_score, type, enabled)
VALUES
  ('active_answer', '积极回答', 10, 'classroom', 1),
  ('classwork_correct', '课堂练习正确', 20, 'exercise', 1),
  ('homework_correct', '课后作业正确', 20, 'homework', 1),
  ('homework_completion', '作业完成度', 10, 'homework', 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  default_score = VALUES(default_score),
  type = VALUES(type),
  enabled = VALUES(enabled);

INSERT INTO users (id, role, name, student_no, phone, password_hash, status)
VALUES
  (1, 'teacher', 'teacher1', NULL, '13800000001', '123456', 1),
  (1001, 'student', '张三', 'S1001', '13800001001', '123456', 1),
  (1002, 'student', '李四', 'S1002', '13800001002', '123456', 1),
  (1003, 'student', '王五', 'S1003', '13800001003', '123456', 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  phone = VALUES(phone),
  status = VALUES(status);

INSERT INTO classes (id, name, grade, teacher_id)
VALUES
  (1, '高一(1)班', '高一', 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  grade = VALUES(grade),
  teacher_id = VALUES(teacher_id);

INSERT INTO class_students (class_id, student_id, seat_no)
VALUES
  (1, 1001, 1),
  (1, 1002, 2),
  (1, 1003, 3)
ON DUPLICATE KEY UPDATE
  seat_no = VALUES(seat_no);

INSERT INTO lessons (id, class_id, title, lesson_date, period_no, status, created_by)
VALUES
  (101, 1, '数学-第1课时', '2026-03-08', 1, 'ongoing', 1)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  status = VALUES(status);
