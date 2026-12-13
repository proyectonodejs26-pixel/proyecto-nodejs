import { Body, Controller, Get, Post, Req, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('perfil')
  perfil(@Req() request: any) {
    const usuario = this.authService.obtenerUsuarioDelToken(request.headers.authorization);
    if (!usuario) throw new UnauthorizedException('Token inválido o vencido');
    return usuario;
  }
}
