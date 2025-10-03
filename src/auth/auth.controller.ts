import { Controller, Post, Body, ValidationPipe } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiOperation, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  SignupDto,
  ActivateUserDto,
  SigninDto,
  ResetPasswordDto,
  ForgotPasswordDto,
  UpdatePasswordDto,
  ResendOtpDto,
  RefreshTokenDto,
} from './dto/auth.dto';

@ApiTags('Authentication')
@ApiBearerAuth('JWT-auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Register a new user' })
  @Post('signup')
  async signup(@Body(new ValidationPipe()) body: SignupDto) {
    return this.authService.signup(body);
  }

  @ApiOperation({ summary: 'Resend OTP' })
  @Post('resend-otp')
  async resendOtp(@Body(new ValidationPipe()) body: ResendOtpDto) {
    return this.authService.resendOtp(body);
  }

  @ApiOperation({ summary: 'Activate a user' })
  @Post('activate')
  async activateUser(@Body(new ValidationPipe()) body: ActivateUserDto) {
    return this.authService.activateUser(body);
  }

  @ApiOperation({ summary: 'Signin user' })
  @Post('signin')
  async signin(@Body(new ValidationPipe()) body: SigninDto) {
    return this.authService.signin(body);
  }

  @ApiOperation({ summary: 'Reset password' })
  @Post('reset-password')
  async resetPassword(@Body(new ValidationPipe()) body: ResetPasswordDto) {
    return this.authService.resetUserPassword(body);
  }

  @ApiOperation({ summary: 'Forgot password' })
  @Post('forgot-password')
  async forgotPassword(@Body(new ValidationPipe()) body: ForgotPasswordDto) {
    return this.authService.redirectForForgotPassword(body);
  }

  @ApiOperation({ summary: 'Update password' })
  @Post('update-password')
  async updatePassword(@Body(new ValidationPipe()) body: UpdatePasswordDto) {
    return this.authService.updateUserPassword(body);
  }

  @ApiOperation({ summary: 'Refresh access token' })
  @Post('refresh-token')
  async refreshToken(@Body(new ValidationPipe()) body: RefreshTokenDto) {
    return this.authService.refreshAccessToken(body.refreshToken);
  }
}
