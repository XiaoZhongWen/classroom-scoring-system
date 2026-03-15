import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../common/prisma.service';
import { JwtUser } from './auth.types';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async webLogin(identifier: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        status: 1,
        OR: [
          { username: identifier },
          { name: identifier },
          { phone: identifier },
          { studentNo: identifier },
        ],
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('账号或密码错误');
    }

    const matched = user.passwordHash.startsWith('$2')
      ? await bcrypt.compare(password, user.passwordHash)
      : password === user.passwordHash;
    if (!matched) {
      throw new UnauthorizedException('账号或密码错误');
    }

    return this.buildAuthResponse(user);
  }

  async wxLogin(code: string) {
    const wxOpenid = `wx_${code}`;
    let user = await this.prisma.user.findUnique({ where: { wxOpenid } });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          role: 'student',
          username: `wx_${code.slice(-8)}`,
          name: `微信学生${code.slice(-4)}`,
          wxOpenid,
          status: 1,
        },
      });
    }

    return this.buildAuthResponse(user);
  }

  buildAuthResponse(user: User) {
    const payload: JwtUser = {
      sub: Number(user.id),
      role: user.role as JwtUser['role'],
      name: user.name,
    };

    return {
      token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        role: user.role,
        name: user.name,
      },
    };
  }
}
