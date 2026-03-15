import { IsNotEmpty, IsString } from 'class-validator';

export class WebLoginDto {
  @IsString()
  @IsNotEmpty()
  identifier!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class WxLoginDto {
  @IsString()
  @IsNotEmpty()
  code!: string;
}
