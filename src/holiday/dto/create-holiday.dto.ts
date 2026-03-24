import {
    IsString, IsDate, IsEnum, IsOptional, IsNumber,
    IsArray, IsBoolean, MinLength, Min, Max,
  } from 'class-validator';
  import { Type } from 'class-transformer';
  import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
  
  export class CreateHolidayDto {
    @ApiProperty({ example: 'Republic Day' })
    @IsString() @MinLength(2) title: string;
  
    @ApiProperty({ example: '2024-01-26' })
    @Type(() => Date) @IsDate() date: Date;
  
    @ApiProperty({ enum: ['national', 'regional', 'optional', 'company'] })
    @IsEnum(['national', 'regional', 'optional', 'company']) type: string;
  
    @ApiPropertyOptional()
    @IsOptional() @IsString() description: string;
  
    @ApiPropertyOptional({ type: [String], description: 'Office locations this applies to' })
    @IsOptional() @IsArray() @IsString({ each: true }) applicableLocations: string[];
  }
  
  export class UpdateHolidayDto {
    @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(2) title: string;
    @ApiPropertyOptional() @IsOptional() @Type(() => Date) @IsDate() date: Date;
    @ApiPropertyOptional({ enum: ['national', 'regional', 'optional', 'company'] })
    @IsOptional() @IsEnum(['national', 'regional', 'optional', 'company']) type: string;
    @ApiPropertyOptional() @IsOptional() @IsString() description: string;
    @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) applicableLocations: string[];
    @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive: boolean;
  }