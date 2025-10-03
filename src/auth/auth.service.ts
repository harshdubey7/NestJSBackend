import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from 'src/models/user.model';
import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { getRegistrationEmailTemplate } from './templates/registration.template';
import { RoleEnum } from 'src/enums/userRole.enum';
import * as nodemailer from 'nodemailer';
import * as bcrypt from 'bcrypt';
import { getForgotPasswordEmailTemplate } from './templates/forgot-password.template';
import {
  SignupDto,
  ActivateUserDto,
  SigninDto,
  ResetPasswordDto,
  ForgotPasswordDto,
  UpdatePasswordDto,
  ResendOtpDto,
} from './dto/auth.dto';
import {
  verifyToken,
  signToken,
  signRefreshToken,
  verifyRefreshToken,
} from 'src/utils/jwt.util';

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectModel(User)
    private userModel: typeof User,
  ) {
    // Initialize nodemailer transporter
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  private async sendEmail(to: string, subject: string, html: string) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject,
        html,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to send email: ${error.message}`,
      );
    }
  }

  private _generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async signup(body: SignupDto) {
    try {
      const { email } = body;
      const orgDomain = process.env.ORGANISATION_EMAIL;
      if (!email.toLowerCase().includes(orgDomain)) {
        throw new HttpException(
          'Please register using your organization domain!',
          HttpStatus.BAD_REQUEST,
        );
      }

      const existingUser = await this.userModel.findOne({
        where: { email: email.toLowerCase() },
      });

      if (existingUser) {
        throw new HttpException('User already exists!', HttpStatus.BAD_REQUEST);
      }

      const otp = this._generateOTP();

      const token = signToken({ email: email.toLowerCase() });

      const verificationUrl = `${process.env.FRONTEND_HOST}:${process.env.FRONTEND_PORT}/activateAccount/${token}`;

      await this.userModel.create({
        email: email.toLowerCase(),
        otp,
        isActive: false,
        password: '',
        role: RoleEnum.USER,
      });

      await this.sendEmail(
        email,
        'Verify Your Email',
        getRegistrationEmailTemplate(otp, verificationUrl),
      );

      return {
        statusCode: HttpStatus.CREATED,
        message: 'Registration successful',
        data: {
          email: email,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  private _encryptPassword(password: string): string {
    const salt = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(password, salt);
  }

  async activateUser(body: ActivateUserDto) {
    try {
      const { token, emailOtp, password } = body;
      const payload = await verifyToken(token);
      const email = payload.email;
      const otp = emailOtp;

      const user = await this.userModel.findOne({
        where: {
          email: email.toLowerCase(),
          otp,
        },
      });

      if (!user) {
        throw new BadRequestException('OTP is invalid');
      }

      const hashedPassword = this._encryptPassword(password);

      // Update user
      await user.update({
        isActive: true,
        password: hashedPassword,
        passwordUpdatedAt: new Date(),
        otp: null, // Clear the OTP after successful activation
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'User activated!',
        data: {
          guid: user.guid,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  private _comparePasswords(
    plainPassword: string,
    hashedPassword: string,
  ): boolean {
    return bcrypt.compareSync(plainPassword, hashedPassword);
  }

  async signin(body: SigninDto) {
    try {
      const { email, password } = body;

      const user = await this.userModel.findOne({
        where: { email: email.toLowerCase() },
      });

      if (!user) {
        throw new HttpException(
          'Invalid credentials!',
          HttpStatus.UNAUTHORIZED,
        );
      }

      if (!user.isActive) {
        throw new HttpException('User not verified!', HttpStatus.UNAUTHORIZED);
      }

      const isPasswordValid = this._comparePasswords(password, user.password);
      if (!isPasswordValid) {
        throw new HttpException(
          'Invalid credentials!',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const accessToken = signToken({
        email: user.email,
        guid: user.guid,
        role: user.role,
        isActive: user.isActive,
        passwordUpdatedAt: user.passwordUpdatedAt,
      });

      const refreshToken = signRefreshToken({
        guid: user.guid,
        email: user.email,
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'Logged in successfully!',
        data: {
          guid: user.guid,
          email: user.email,
          passwordUpdatedAt: user.passwordUpdatedAt,
          role: user.role,
          accessToken: `Bearer ${accessToken}`,
          refreshToken: `Bearer ${refreshToken}`,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async resetUserPassword(body: ResetPasswordDto) {
    try {
      const { email, newPassword, oldPassword } = body;

      if (newPassword === oldPassword) {
        throw new HttpException(
          'The new password is same as old password.',
          HttpStatus.BAD_REQUEST,
        );
      }

      const user = await this.userModel.findOne({
        where: {
          email: email.toLowerCase(),
        },
      });

      if (!user) {
        throw new HttpException('User not available!', HttpStatus.BAD_REQUEST);
      }

      const isOldPasswordValid = this._comparePasswords(
        oldPassword,
        user.password,
      );
      if (!isOldPasswordValid) {
        throw new HttpException(
          'The current password is invalid.',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const hashedPassword = this._encryptPassword(newPassword);

      const [updatedCount, [updatedUser]] = await this.userModel.update(
        {
          password: hashedPassword,
          passwordUpdatedAt: new Date(),
        },
        {
          where: { guid: user.guid },
          returning: true,
        },
      );
      console.log('updatedCount>>>', updatedCount);

      return {
        statusCode: HttpStatus.OK,
        message: 'User password updated',
        data: {
          guid: updatedUser.guid,
          email: updatedUser.email,
          role: updatedUser.role,
          isActive: updatedUser.isActive,
          passwordUpdatedAt: updatedUser.passwordUpdatedAt,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async redirectForForgotPassword(body: ForgotPasswordDto) {
    try {
      const { email } = body;

      const user = await this.userModel.findOne({
        where: {
          email: email.toLowerCase(),
        },
      });

      if (!user) {
        throw new HttpException(
          'User is not available!',
          HttpStatus.BAD_REQUEST,
        );
      }

      const emailToken = signToken({ email: email });

      const verificationUrl = `${process.env.FRONTEND_HOST}:${process.env.FRONTEND_PORT}/forgetPassword/${emailToken}`;

      await this.sendEmail(
        email,
        'Forgot Password',
        getForgotPasswordEmailTemplate(verificationUrl),
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'Password reset email sent successfully',
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async updateUserPassword(body: UpdatePasswordDto) {
    try {
      const { token, newPassword } = body;

      const payload = await verifyToken(token);
      const email = payload.email;

      const user = await this.userModel.findOne({
        where: {
          email: email.toLowerCase(),
        },
      });

      if (!user) {
        throw new HttpException('User not available!', HttpStatus.BAD_REQUEST);
      }

      const hashedPassword = this._encryptPassword(newPassword);

      // Compare new password with old password using bcrypt
      const isSamePassword = this._comparePasswords(newPassword, user.password);
      if (isSamePassword) {
        throw new HttpException(
          'The new password is same as old password.',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Update user
      const [updatedCount] = await this.userModel.update(
        {
          password: hashedPassword,
          passwordUpdatedAt: new Date(),
        },
        {
          where: { guid: user.guid },
        },
      );
      console.log('updatedCount>>>', updatedCount);

      const success = updatedCount > 0;
      console.log('success>>>', success);

      return {
        statusCode: HttpStatus.OK,
        message: 'User password updated',
        data: {
          guid: user.guid,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          passwordUpdatedAt: user.passwordUpdatedAt,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async resendOtp(body: ResendOtpDto) {
    try {
      const { email } = body;

      const user = await this.userModel.findOne({
        where: { email: email.toLowerCase() },
      });

      if (!user) {
        throw new HttpException('User not found!', HttpStatus.NOT_FOUND);
      }

      const otp = this._generateOTP();

      // Update user with new OTP
      await user.update({ otp });

      const emailToken = signToken({ email: email });

      const verificationUrl = `${process.env.FRONTEND_HOST}:${process.env.FRONTEND_PORT}/activateAccount/${emailToken}`;

      await this.sendEmail(
        email,
        'New OTP for Email Verification',
        getRegistrationEmailTemplate(otp, verificationUrl),
      );

      return {
        statusCode: HttpStatus.OK,
        message: 'OTP sent!',
        user: email,
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      // Verify refresh token
      const decoded = await verifyRefreshToken(refreshToken);

      // Find user with this refresh token
      const user = await this.userModel.findOne({
        where: {
          guid: decoded.guid,
        },
      });

      if (!user) {
        throw new HttpException(
          'Invalid refresh token',
          HttpStatus.UNAUTHORIZED,
        );
      }

      // Generate new access token
      const accessToken = signToken({
        email: user.email,
        guid: user.guid,
        role: user.role,
        isActive: user.isActive,
        passwordUpdatedAt: user.passwordUpdatedAt,
      });

      const newRefreshToken = signRefreshToken({
        guid: user.guid,
        email: user.email,
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'Access token refreshed successfully',
        data: {
          accessToken: `Bearer ${accessToken}`,
          refreshToken: `Bearer ${newRefreshToken}`,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
