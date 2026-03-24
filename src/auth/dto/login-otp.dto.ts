// login-otp.dto.ts
// verify-otp.dto.ts
import { IsEmail, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({ example: 'john.doe@company.com' })
  @IsEmail() email: string;
}



export class VerifyOtpDto {
  @ApiProperty({ example: 'john.doe@company.com' })
  @IsEmail() email: string;

  @ApiProperty({ example: '123456' })
  @IsString() @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  otp: string;
}