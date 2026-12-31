import type { AuthUser } from '../common/types/auth-user';
import { ErrorResponseDto } from '../dto/error-response.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { ApiNoContentResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { SessionClientType } from '../models/user-session.entity';
import { Controller, Post, Body, HttpCode, Res, UseGuards, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiTooManyRequestsResponse,
  ApiConflictResponse,
  ApiServiceUnavailableResponse,
} from '@nestjs/swagger';
import type { Response, CookieOptions, Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from '../dto/login.dto';
import { GoogleLoginDto } from '../dto/google-login.dto';
import { LoginWebResponseDto, LoginMobileResponseDto } from '../dto/login-response.dto';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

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
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiTooManyRequestsResponse({
    type: ErrorResponseDto,
    description: 'Demasiados intentos de autenticación. Intente nuevamente más tarde.',
  })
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
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Datos de autenticación inválidos.' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Credenciales inválidas o cuenta desactivada.' })
  @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Origen de solicitud no autorizado.' })
  async loginWeb(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response): Promise<LoginWebResponseDto> {
    const result = await this.authService.login(dto, SessionClientType.WEB);

    res.cookie('access_token', result.access_token, {
      ...this.getCookieOptions(),
      maxAge: this.authService.getTokenMaxAge(result.access_token),
    });

    return { user: result.user };
  }

  @Post('login/mobile')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiTooManyRequestsResponse({
    type: ErrorResponseDto,
    description: 'Demasiados intentos de autenticación. Intente nuevamente más tarde.',
  })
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
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Datos de autenticación inválidos.' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Credenciales inválidas o cuenta desactivada.' })
  loginMobile(@Body() dto: LoginDto): Promise<LoginMobileResponseDto> {
    return this.authService.login(dto, SessionClientType.MOBILE);
  }

  @Post('google/web')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(200)
  @ApiOperation({
    summary: 'Iniciar sesión Web con Google',
    description:
      'Verifica la identidad de Google, registra al cliente cuando corresponda y entrega el JWT mediante una cookie HttpOnly.',
  })
  @ApiBody({ type: GoogleLoginDto })
  @ApiOkResponse({ description: 'Autenticación Web exitosa.', type: LoginWebResponseDto })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Datos inválidos o política de privacidad no aceptada.',
  })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Identidad de Google inválida o usuario no autorizado.',
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Origen de solicitud no autorizado.' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Conflicto con una cuenta existente.' })
  @ApiTooManyRequestsResponse({ type: ErrorResponseDto, description: 'Demasiados intentos de autenticación.' })
  @ApiServiceUnavailableResponse({ type: ErrorResponseDto, description: 'Autenticación con Google no configurada.' })
  async loginGoogleWeb(
    @Body() dto: GoogleLoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginWebResponseDto> {
    const result = await this.authService.loginGoogle(dto, SessionClientType.WEB);

    res.cookie('access_token', result.access_token, {
      ...this.getCookieOptions(),
      maxAge: this.authService.getTokenMaxAge(result.access_token),
    });

    return { user: result.user };
  }

  @Post('google/mobile')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(200)
  @ApiOperation({
    summary: 'Iniciar sesión Mobile con Google',
    description:
      'Verifica la identidad de Google, registra al cliente cuando corresponda y devuelve el JWT para autenticación mediante Bearer Token.',
  })
  @ApiBody({ type: GoogleLoginDto })
  @ApiOkResponse({ description: 'Autenticación Mobile exitosa.', type: LoginMobileResponseDto })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Datos inválidos o política de privacidad no aceptada.',
  })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Identidad de Google inválida o usuario no autorizado.',
  })
  @ApiForbiddenResponse({
    type: ErrorResponseDto,
    description: 'Origen de solicitud no autorizado cuando se utilizan cookies.',
  })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Conflicto con una cuenta existente.' })
  @ApiTooManyRequestsResponse({ type: ErrorResponseDto, description: 'Demasiados intentos de autenticación.' })
  @ApiServiceUnavailableResponse({ type: ErrorResponseDto, description: 'Autenticación con Google no configurada.' })
  loginGoogleMobile(@Body() dto: GoogleLoginDto): Promise<LoginMobileResponseDto> {
    return this.authService.loginGoogle(dto, SessionClientType.MOBILE);
  }

  @Post('forgot-password')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @HttpCode(200)
  @ApiOperation({ summary: 'Solicitar recuperación de contraseña' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiOkResponse({ description: 'Solicitud procesada sin revelar la existencia de la cuenta.' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Correo electrónico inválido.' })
  @ApiForbiddenResponse({
    type: ErrorResponseDto,
    description: 'Origen de solicitud no autorizado cuando se utilizan cookies.',
  })
  @ApiTooManyRequestsResponse({ type: ErrorResponseDto, description: 'Demasiadas solicitudes de recuperación.' })
  @ApiServiceUnavailableResponse({ type: ErrorResponseDto, description: 'Servicio de recuperación no configurado.' })
  forgotPassword(@Body() dto: ForgotPasswordDto): Promise<{ message: string }> {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(204)
  @ApiOperation({ summary: 'Restablecer contraseña mediante un token de recuperación' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiNoContentResponse({ description: 'Contraseña actualizada y sesiones anteriores revocadas.' })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Token inválido, expirado, utilizado o datos incorrectos.',
  })
  @ApiForbiddenResponse({
    type: ErrorResponseDto,
    description: 'Origen de solicitud no autorizado cuando se utilizan cookies.',
  })
  @ApiTooManyRequestsResponse({ type: ErrorResponseDto, description: 'Demasiados intentos de restablecimiento.' })
  resetPassword(@Body() dto: ResetPasswordDto): Promise<void> {
    return this.authService.resetPassword(dto);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @HttpCode(200)
  @ApiOperation({
    summary: 'Cerrar sesión Web o Mobile',
    description: 'Revoca la sesión actual y elimina la cookie de autenticación cuando corresponda.',
  })
  @ApiOkResponse({ description: 'Sesión cerrada correctamente.' })
  @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Origen de solicitud no autorizado.' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Sesión no válida o expirada.' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const user = req.user as AuthUser;

    await this.authService.logout(user.id, user.sessionId);

    res.clearCookie('access_token', this.getCookieOptions());

    return { message: 'Sesión cerrada correctamente' };
  }
}
