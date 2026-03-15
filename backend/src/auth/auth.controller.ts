import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AuthService } from './auth.service';
import { JwtUser } from './auth.types';
import { WebLoginDto, WxLoginDto } from './dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('web-login')
  webLogin(@Body() body: WebLoginDto) {
    return this.authService.webLogin(body.identifier, body.password);
  }

  @Post('wx-login')
  wxLogin(@Body() body: WxLoginDto) {
    return this.authService.wxLogin(body.code);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: JwtUser) {
    return {
      id: user.sub,
      role: user.role,
      name: user.name,
    };
  }
}
