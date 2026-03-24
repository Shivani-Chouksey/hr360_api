import {
    IsString, IsEnum, IsDate, IsNumber, IsOptional,
    IsArray, MinLength, Min,
  } from 'class-validator';
  import { Type } from 'class-transformer';
  import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
  
  export class ApplyLeaveDto {
    @ApiProperty({ enum: ['annual', 'sick', 'casual', 'maternity', 'paternity', 'compensatory', 'unpaid'] })
    @IsEnum(['annual', 'sick', 'casual', 'maternity', 'paternity', 'compensatory', 'unpaid'])
    leaveType: string;
  
    @ApiProperty({ example: '2024-01-15' })
    @Type(() => Date) @IsDate() fromDate: Date;
  
    @ApiProperty({ example: '2024-01-17' })
    @Type(() => Date) @IsDate() toDate: Date;
  
    @ApiPropertyOptional({ enum: ['full-day', 'first-half', 'second-half'], default: 'full-day' })
    @IsOptional() @IsEnum(['full-day', 'first-half', 'second-half']) dayType: string;
  
    @ApiProperty({ minLength: 10 })
    @IsString() @MinLength(10, { message: 'Reason must be at least 10 characters' }) reason: string;
  
    @ApiPropertyOptional({ type: [String] })
    @IsOptional() @IsArray() @IsString({ each: true }) attachments: string[];
  }
  
  export class UpdateLeaveStatusDto {
    @ApiProperty({ enum: ['approved', 'rejected', 'cancelled'] })
    @IsEnum(['approved', 'rejected', 'cancelled']) status: string;
  
    @ApiPropertyOptional({ minLength: 5 })
    @IsOptional() @IsString() @MinLength(5) remarks: string;
  }
  
  export class UpdateLeaveDto {
    @ApiPropertyOptional()
    @IsOptional() @Type(() => Date) @IsDate() fromDate: Date;
  
    @ApiPropertyOptional()
    @IsOptional() @Type(() => Date) @IsDate() toDate: Date;
  
    @ApiPropertyOptional()
    @IsOptional() @IsString() @MinLength(10) reason: string;
  
    @ApiPropertyOptional()
    @IsOptional() @IsArray() @IsString({ each: true }) attachments: string[];
  }