import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { SignOptions } from 'jsonwebtoken';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtStrategy } from './auth/jwt.strategy';
import { AdminController } from './admin/admin.controller';
import { AdminService } from './admin/admin.service';
import { ClassesController } from './classes/classes.controller';
import { ClassesService } from './classes/classes.service';
import { LessonsController } from './lessons/lessons.controller';
import { LessonsService } from './lessons/lessons.service';
import { PrismaService } from './common/prisma.service';
import { RolesGuard } from './common/roles.guard';
import { ScoresController } from './scores/scores.controller';
import { ScoresService } from './scores/scores.service';
import { StatsController } from './stats/stats.controller';
import { StatsService } from './stats/stats.service';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-secret',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'],
      },
    }),
  ],
  controllers: [
    AuthController,
    AdminController,
    ClassesController,
    LessonsController,
    ScoresController,
    StatsController,
  ],
  providers: [
    PrismaService,
    JwtStrategy,
    AuthService,
    AdminService,
    RolesGuard,
    ClassesService,
    LessonsService,
    ScoresService,
    StatsService,
  ],
})
export class AppModule {}
