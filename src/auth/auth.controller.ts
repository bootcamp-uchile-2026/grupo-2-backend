import { Controller, Post, Body, HttpCode, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation, ApiBody, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiForbiddenResponse } from '@nestjs/swagger';
import type { Response, CookieOptions } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from '../dto/login.dto';
import { LoginWebResponseDto, LoginMobileResponseDto } from '../dto/login-response.dto';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService) { }

  private getCookieOptions(): CookieOptions {

    const secure = this.configService.get<string>('COOKIE_SECURE', 'true') === 'true';
    const sameSite = this.configService.get<string>('COOKIE_SAME_SITE', 'lax');

    if (!['strict', 'lax', 'none'].includes(sameSite) || (sameSite === 'none' && !secure)) {
      throw new Error('Configuración de cookies inválida');
    }

    return {
      httpOnly: true,
      secure,
      sameSite: sameSite as 'strict' | 'lax' | 'none',
      path: '/',
    };
  }

  @Post('login/web')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Iniciar sesión Web',
    description: 'Autentica un usuario y entrega el JWT mediante una cookie HttpOnly.',
  })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Autenticación Web exitosa.',
    type: LoginWebResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Datos de autenticación inválidos.' })
  @ApiUnauthorizedResponse({ description: 'Credenciales inválidas o cuenta desactivada.' })
  @ApiForbiddenResponse({ description: "Origen de solicitud no autorizado." })
  async loginWeb(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response): Promise<LoginWebResponseDto> {

    const result = await this.authService.login(dto);

    res.cookie('access_token', result.access_token, {
      ...this.getCookieOptions(),
      maxAge: 60 * 60 * 1000,
    });

    return { user: result.user };
  }

  @Post('login/mobile')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Iniciar sesión Mobile',
    description: 'Autentica un usuario y devuelve un JWT para autenticación mediante Bearer Token.',
  })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Autenticación Mobile exitosa.',
    type: LoginMobileResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Datos de autenticación inválidos.' })
  @ApiUnauthorizedResponse({ description: 'Credenciales inválidas o cuenta desactivada.' })
  loginMobile(@Body() dto: LoginDto): Promise<LoginMobileResponseDto> {

    return this.authService.login(dto);
  }

  @Post('logout')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Cerrar sesión Web',
    description: 'Elimina la cookie de autenticación del navegador.',
  })
  @ApiOkResponse({ description: 'Sesión cerrada correctamente.' })
  @ApiForbiddenResponse({ description: "Origen de solicitud no autorizado." })
  logout(@Res({ passthrough: true }) res: Response) {

    res.clearCookie('access_token', this.getCookieOptions());

    return { message: 'Sesión cerrada correctamente' };
  }
}