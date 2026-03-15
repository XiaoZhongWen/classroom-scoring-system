# 课堂评分系统（MVP，可运行骨架）

目录说明：
- `db/schema.sql`: MySQL 建表脚本
- `backend/`: NestJS + Prisma + JWT 后端
- `miniapp/`: 微信小程序示例（教师快捷打分、学生首页）
- `web/`: Web 示例（教师打分、学生柱状图/饼状图）

## 1) 初始化数据库
```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS classroom_scoring DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:push
npm run db:seed
```

## 2) 启动后端
```bash
cd backend
npm run start:dev
```

默认 API 地址：`http://localhost:3000/api`
默认数据库：本机 `MySQL`

## 3) 演示账号
- 教师：`teacher1 / 123456`
- 学生：`S1001 / 123456`

## 4) 运行微信小程序
- 微信开发者工具打开 `miniapp/`
- 修改 `miniapp/utils/api.js` 的 `BASE_URL` 为可访问后端地址
- 在微信开发者工具执行“工具 -> 构建 npm”（项目已包含 `echarts` 与 `echarts-for-weixin`）
- 教师页会自动用演示教师账号登录；学生页使用微信登录接口，并展示柱状图/饼状图

## 5) 运行 Web 示例
- 直接浏览器打开 `web/index.html`
- `teacher.html`：教师登录后快捷打分
- `student.html`：学生登录后查看排名柱状图和分数构成饼状图

## 6) 已完成能力
- MySQL 数据库模型（用户/班级/课次/评分项/评分流水/操作审计）
- JWT 鉴权（Web 登录 + 微信登录）
- 角色权限（老师可写、学生只读自己的统计）
- 评分流水新增/修改/撤销（软删）
- 统计接口：课次排名、班级总排名、个人构成、个人时间线
- 教师小程序：快捷打分 + 实时排名柱状图 + 按评分项筛选排名
- 学生小程序：班级排名柱状图 + 个人得分构成饼状图

## 7) 下一步建议
- 接入真实微信 `code2Session`（替换演示 `wx_${code}` 逻辑）
- 增加刷新令牌与登录过期处理
- 小程序接入 `echarts-for-weixin` 实际图表组件
- 增加导出报表（CSV/Excel）
