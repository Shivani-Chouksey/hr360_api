import {
  Injectable, UnauthorizedException, BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { EmployeeService } from '../employee/employee.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from '../employee/schemas/employee.schema';

@Injectable()
export class AuthService {
  constructor(
    private readonly employeeService: EmployeeService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    @InjectModel(Employee.name)
    private readonly employeeModel: Model<EmployeeDocument>,
  ) {}

  // ── Password Login ───────────────────────────────────────────────────────────
  async loginWithPassword(email: string, password: string) {
    const employee = await this.employeeService.findByEmail(email);
    if (!employee) throw new UnauthorizedException('Invalid credentials');
    if (!employee.isActive)
      throw new UnauthorizedException('Account is deactivated');

    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    // ✅ Fix: cast to any to access _id
    await this.employeeModel.findByIdAndUpdate((employee as any)._id, {
      lastLogin: new Date(),
    });

    return this.generateToken(employee);
  }

  // ── Send OTP ─────────────────────────────────────────────────────────────────
  async sendOtp(email: string) {
    const employee = await this.employeeService.findByEmail(email);
    if (!employee) throw new NotFoundException('Employee not found');
    if (!employee.isActive)
      throw new UnauthorizedException('Account is deactivated');

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(
      Date.now() + this.config.get<number>('OTP_EXPIRES_IN', 300) * 1000,
    );

    // ✅ Fix: cast to any to access _id
    await this.employeeModel.findByIdAndUpdate((employee as any)._id, {
      otp: await bcrypt.hash(otp, 10),
      otpExpiresAt,
    });

    await this.sendOtpEmail(
      email,
      otp,
      (employee as any).personal?.firstName,
    );

    return { message: 'OTP sent successfully', expiresIn: '5 minutes' };
  }

  // ── Verify OTP ───────────────────────────────────────────────────────────────
  async verifyOtp(email: string, otp: string) {
    const employee = await this.employeeService.findByEmail(email);
    if (!employee) throw new NotFoundException('Employee not found');

    if (!employee.otp || !employee.otpExpiresAt) {
      throw new BadRequestException('No OTP found. Please request a new OTP');
    }

    if (new Date() > employee.otpExpiresAt) {
      // ✅ Fix: cast to any to access _id
      await this.employeeModel.findByIdAndUpdate((employee as any)._id, {
        $unset: { otp: 1, otpExpiresAt: 1 },
      });
      throw new BadRequestException('OTP has expired');
    }

    const isOtpValid = await bcrypt.compare(otp, employee.otp);
    if (!isOtpValid) throw new BadRequestException('Invalid OTP');

    // ✅ Fix: cast to any to access _id
    await this.employeeModel.findByIdAndUpdate((employee as any)._id, {
      $unset: { otp: 1, otpExpiresAt: 1 },
      lastLogin: new Date(),
    });

    return this.generateToken(employee);
  }

  // ── Generate JWT ─────────────────────────────────────────────────────────────
  private generateToken(employee: EmployeeDocument) {
    const emp = employee as any; // ✅ Fix: cast once for all _id and nested access

    const payload = {
      sub: emp._id,
      email: emp.company?.companyEmail,
      role: employee.role,
    };

    const token = this.jwtService.sign(payload);

    return {
      accessToken: token,
      tokenType: 'Bearer',
      expiresIn: this.config.get('JWT_EXPIRES_IN', '7d'),
      employee: {
        id: emp._id,                         // ✅ Fixed
        name: `${emp.personal?.firstName} ${emp.personal?.lastName}`,
        email: emp.company?.companyEmail,
        role: employee.role,
        employeeId: emp.company?.employeeId,
      },
    };
  }

  // ── Send OTP via Email ───────────────────────────────────────────────────────
  private async sendOtpEmail(email: string, otp: string, name: string) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: +(process.env.SMTP_PORT || 587),
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });

      await transporter.sendMail({
        from: `"HRMS" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Your Login OTP - HRMS',
        html: `
          <h2>Hello ${name || ''},</h2>
          <p>Your OTP for login is: <strong style="font-size:24px">${otp}</strong></p>
          <p>This OTP is valid for <strong>5 minutes</strong>.</p>
          <p>Do not share this OTP with anyone.</p>
        `,
      });
    } catch (err) {
      console.error('Email sending failed:', (err as Error).message);
      console.log(`[DEV] OTP for ${email}: ${otp}`); // fallback log for dev
    }
  }
}