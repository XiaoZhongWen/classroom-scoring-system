# 兮子教育课堂成长系统 OpenCloudOS 9 部署命令清单

## 1. 适用环境

- 服务器系统：`OpenCloudOS 9`
- 服务器地域：上海
- 域名：`xiziedu365.com`
- 前后端共用一个域名
- 当前状态：ICP备案进行中

当前建议：

1. 备案未通过前，先用服务器公网 IP 完成部署与联调
2. 备案通过后，再切换正式域名与 HTTPS

## 2. 部署目标结构

建议结构：

- `Nginx`：托管 `web/` 静态页面
- `NestJS`：本机 `3000` 端口运行
- `MySQL`：本机运行
- `PM2`：守护 `NestJS`

最终访问方式：

- 前端：`https://xiziedu365.com`
- API：`https://xiziedu365.com/api`

## 3. 上线前先确认

在腾讯云控制台确认：

1. 安全组已放行：
   - `22`
   - `80`
   - `443`
2. 如果系统启用了本机防火墙，也要同步放行

## 4. 首次登录服务器

在本地终端执行：

```bash
ssh root@你的服务器公网IP
```

如果你不是 `root` 用户，请把后面的命令按需加上 `sudo`。

## 5. 更新系统与安装基础工具

```bash
dnf update -y
dnf install -y git curl wget vim tar unzip gcc-c++ make
```

## 6. 安装 Nginx

先走系统仓库的简化方案，当前阶段够用：

```bash
dnf install -y nginx
systemctl enable --now nginx
systemctl status nginx --no-pager
```

如果 `nginx` 包不存在，再补 `epel-release`：

```bash
dnf install -y epel-release
dnf clean all
dnf update -y
dnf install -y nginx
systemctl enable --now nginx
```

## 7. 安装 Node.js

### 7.1 先尝试系统仓库

```bash
dnf install -y nodejs npm
node -v
npm -v
```

要求：

- `node -v` 最好 `>= 20`

如果系统仓库版本足够，就先用系统仓库版本。

### 7.2 如果系统仓库版本太低，再切 NodeSource

```bash
curl -fsSL https://rpm.nodesource.com/setup_22.x | bash -
dnf install -y nodejs
node -v
npm -v
```

当前项目依赖是 NestJS 10 + Prisma 6，按工程判断，`Node.js 20/22` 都是合适的。

## 8. 安装 PM2

```bash
npm install -g pm2@latest
pm2 -v
```

## 9. 安装 MySQL 8.4 LTS

### 9.1 安装 MySQL 官方仓库

```bash
dnf install -y https://dev.mysql.com/get/mysql84-community-release-el9-3.noarch.rpm
```

### 9.2 安装 MySQL Server

```bash
dnf install -y mysql-community-server
systemctl enable --now mysqld
systemctl status mysqld --no-pager
```

### 9.3 查看初始 root 密码

```bash
grep 'temporary password' /var/log/mysqld.log
```

### 9.4 运行安全初始化

```bash
mysql_secure_installation
```

建议：

- 设置 root 新密码
- 删除匿名用户
- 禁止远程 root 登录
- 删除 test 数据库

## 10. 创建业务数据库和账号

先进入 MySQL：

```bash
mysql -uroot -p
```

执行：

```sql
CREATE DATABASE classroom_scoring DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'classroom'@'127.0.0.1' IDENTIFIED BY '请替换成强密码';
CREATE USER 'classroom'@'localhost' IDENTIFIED BY '请替换成强密码';

GRANT ALL PRIVILEGES ON classroom_scoring.* TO 'classroom'@'127.0.0.1';
GRANT ALL PRIVILEGES ON classroom_scoring.* TO 'classroom'@'localhost';

FLUSH PRIVILEGES;
```

## 11. 准备项目目录

建议目录：

```bash
mkdir -p /opt/classroom-scoring-system
```

如果你有 Git 仓库：

```bash
cd /opt/classroom-scoring-system
git clone 你的仓库地址 app
```

如果你目前没有远程 Git 仓库：

- 先在本地把项目压缩
- 再通过 `scp` 上传到服务器

例如在本地执行：

```bash
scp -r /Users/xiaozhongwen/ai-dev-env/projects/codex/classroom-scoring-system root@你的服务器公网IP:/opt/classroom-scoring-system/app
```

## 12. 安装后端依赖并初始化

```bash
cd /opt/classroom-scoring-system/app/backend
npm install
```

复制环境变量模板：

```bash
cp .env.example .env
```

编辑 `.env`：

```bash
vim .env
```

建议内容：

```env
DATABASE_URL="mysql://classroom:请替换成强密码@127.0.0.1:3306/classroom_scoring"
JWT_SECRET="请替换成足够复杂的随机字符串"
JWT_EXPIRES_IN="7d"
PORT="3000"
```

然后执行：

```bash
npm run prisma:generate
npm run prisma:push
npm run db:seed
npm run build
```

## 13. 启动后端

### 13.1 先直接测试启动

```bash
cd /opt/classroom-scoring-system/app/backend
npm run start
```

看到正常启动后，`Ctrl + C` 退出。

### 13.2 用 PM2 启动

```bash
cd /opt/classroom-scoring-system/app/backend
pm2 start dist/main.js --name classroom-scoring-backend
pm2 save
pm2 status
```

设置开机自启：

```bash
pm2 startup systemd
```

执行 `pm2 startup systemd` 输出的那条命令，然后再执行一次：

```bash
pm2 save
```

## 14. 部署 Web 静态文件

先准备目录：

```bash
mkdir -p /var/www/classroom-scoring
cp -r /opt/classroom-scoring-system/app/web/* /var/www/classroom-scoring/
```

## 15. 上线前需要修改的前端配置

正式上线前，前端需要把 API 地址改成同域名路径：

当前文件：

- `web/app.js`

需要从：

```js
const API_BASE = 'http://localhost:3000/api';
```

改成：

```js
const API_BASE = '/api';
```

这一步等你让我开始实际上线改动时，我再帮你改。

## 16. 配置 Nginx

先备份默认配置：

```bash
cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak
```

创建站点配置：

```bash
cat >/etc/nginx/conf.d/classroom-scoring.conf <<'EOF'
server {
    listen 80;
    server_name _;

    root /var/www/classroom-scoring;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
```

检查并重载：

```bash
nginx -t
systemctl reload nginx
```

## 17. 备案期间的联调方式

备案未通过前，建议：

1. 先用服务器公网 IP 访问
2. 检查：
   - `http://你的服务器IP`
   - `http://你的服务器IP/api`
3. 不急着绑定正式域名

### 17.1 测试后端是否可用

```bash
curl http://127.0.0.1:3000/api/auth/me
```

预期：

- 返回未授权提示，说明后端已启动

### 17.2 测试 Nginx 转发是否可用

```bash
curl http://127.0.0.1/api/auth/me
```

或者从浏览器直接访问：

- `http://服务器IP`

## 18. 如果系统防火墙启用

先查看：

```bash
systemctl status firewalld --no-pager
```

如果是启用状态，再执行：

```bash
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --reload
```

## 19. 备案通过后要做的事

备案通过后，再执行以下动作：

1. 域名解析到服务器公网 IP
2. 把 Nginx `server_name` 从 `_` 改成：

```nginx
server_name xiziedu365.com www.xiziedu365.com;
```

3. 重新检查并加载 Nginx
4. 配置 HTTPS

## 20. HTTPS 处理建议

备案通过后，再申请 HTTPS。  
建议使用 Let’s Encrypt。

到时建议补装：

```bash
dnf install -y certbot
```

如果系统仓库没有合适版本，再按当时环境选择可用方式安装。  
真正配 HTTPS 时，我建议我们单独走一次，避免和备案切换混在一起。

## 21. 上线后首轮回归

建议至少检查：

1. 管理员能登录
2. 教师能登录
3. 学生能登录
4. 教师能正常评分
5. 撤销评分可用
6. 学生页可查看总览、课次详情和本节课画像
7. 管理端增删改查正常

## 22. 当前最推荐的推进顺序

1. 先完成服务器初始化
2. 安装 Nginx / Node / PM2 / MySQL
3. 上传项目并启动后端
4. 配 Nginx 用 IP 联调
5. 备案通过
6. 域名解析
7. 配 HTTPS
8. 正式回归

## 23. 参考来源

- NGINX 官方安装文档（RHEL 系可用 `dnf install nginx`，生产环境推荐官方仓库）  
  https://docs.nginx.com/nginx/admin-guide/installing-nginx/installing-nginx-open-source/
- MySQL 官方 Yum 仓库安装文档  
  https://dev.mysql.com/doc/refman/8.0/en/linux-installation-yum-repo.html
- MySQL 官方 Yum 仓库下载页（EL9 包）  
  https://dev.mysql.com/downloads/repo/yum/
- PM2 官方安装文档  
  https://doc.pm2.io/en/runtime/guide/installation/

说明：

- 本文档中的 `OpenCloudOS 9` 命令，是按其 RHEL 9 家族兼容特性做的工程化部署方案。
- `Node.js` 安装部分，如果系统仓库版本不足，切换 NodeSource 的步骤属于工程推断，用于确保当前 NestJS + Prisma 项目在生产环境中有足够新的 Node 运行时。
