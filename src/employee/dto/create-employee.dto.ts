import {
    IsString, IsEmail, IsDate, IsEnum, IsBoolean, IsNumber,
    IsArray, IsOptional, ValidateNested, MinLength, MaxLength,
    IsNotEmpty, Min, Max, Matches,
  } from 'class-validator';
  import { Type } from 'class-transformer';
  import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
  
  class AddressDto {
    @ApiProperty() @IsString() @IsNotEmpty() street: string;
    @ApiProperty() @IsString() @IsNotEmpty() city: string;
    @ApiProperty() @IsString() @IsNotEmpty() state: string;
    @ApiProperty() @IsString() @IsNotEmpty() country: string;
    @ApiProperty() @IsString() @IsNotEmpty() pincode: string;
  }
  
  class EmergencyContactDto {
    @ApiProperty() @IsString() @IsNotEmpty() name: string;
    @ApiProperty() @IsString() @IsNotEmpty() relationship: string;
    @ApiProperty() @IsString() @Matches(/^[+]?[0-9]{10,15}$/) phone: string;
  }
  
  export class PersonalInfoDto {
    @ApiProperty() @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(50) firstName: string;
    @ApiProperty() @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(50) lastName: string;
    @ApiProperty() @Type(() => Date) @IsDate() dateOfBirth: Date;
    @ApiProperty({ enum: ['male', 'female', 'other'] }) @IsEnum(['male', 'female', 'other']) gender: string;
    @ApiProperty() @IsString() @IsNotEmpty() nationality: string;
    @ApiPropertyOptional({ enum: ['single', 'married', 'divorced', 'widowed'] })
    @IsOptional() @IsEnum(['single', 'married', 'divorced', 'widowed']) maritalStatus: string;
    @ApiPropertyOptional() @IsOptional() @IsString() bloodGroup: string;
    @ApiProperty() @IsEmail() personalEmail: string;
    @ApiProperty() @IsString() @Matches(/^[+]?[0-9]{10,15}$/) phone: string;
    @ApiPropertyOptional() @IsOptional() @Matches(/^[+]?[0-9]{10,15}$/) alternatePhone: string;
    @ApiPropertyOptional() @IsOptional() @ValidateNested() @Type(() => AddressDto) presentAddress: AddressDto;
    @ApiPropertyOptional() @IsOptional() @ValidateNested() @Type(() => AddressDto) permanentAddress: AddressDto;
    @ApiPropertyOptional() @IsOptional() @ValidateNested() @Type(() => EmergencyContactDto) emergencyContact: EmergencyContactDto;
  }
  
  export class CompanyInfoDto {
    @ApiProperty() @IsString() @IsNotEmpty() employeeId: string;
    @ApiProperty() @IsEmail() companyEmail: string;
    @ApiProperty() @IsString() @IsNotEmpty() department: string;
    @ApiProperty() @IsString() @IsNotEmpty() designation: string;
    @ApiProperty() @IsString() @IsNotEmpty() reportingManager: string;
    @ApiProperty() @IsString() @IsNotEmpty() location: string;
    @ApiProperty() @Type(() => Date) @IsDate() dateOfJoining: Date;
    @ApiPropertyOptional({ enum: ['full-time', 'part-time', 'contract', 'intern'] })
    @IsOptional() @IsEnum(['full-time', 'part-time', 'contract', 'intern']) employmentType: string;
    @ApiPropertyOptional() @IsOptional() @IsBoolean() isProbation: boolean;
    @ApiPropertyOptional() @IsOptional() @Type(() => Date) @IsDate() probationEndDate: Date;
    @ApiPropertyOptional() @IsOptional() @IsString() workShift: string;
    @ApiPropertyOptional({ enum: ['office', 'remote', 'hybrid'] })
    @IsOptional() @IsEnum(['office', 'remote', 'hybrid']) workLocation: string;
  }
  
  class SalaryInfoDto {
    @ApiProperty() @IsNumber() @Min(0) ctc: number;
    @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) basic: number;
    @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) hra: number;
    @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) specialAllowance: number;
    @ApiPropertyOptional() @IsOptional() @IsString() bankName: string;
    @ApiPropertyOptional() @IsOptional() @IsString() accountNumber: string;
    @ApiPropertyOptional() @IsOptional() @IsString() ifscCode: string;
    @ApiPropertyOptional() @IsOptional() @IsString() @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/) panNumber: string;
  }
  
  export class ProfessionalInfoDto {
    @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) @Max(50) totalExperience: number;
    @ApiPropertyOptional() @IsOptional() @IsString() previousCompany: string;
    @ApiPropertyOptional() @IsOptional() @IsString() previousDesignation: string;
    @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) skills: string[];
    @ApiPropertyOptional() @IsOptional() @IsString() highestQualification: string;
    @ApiPropertyOptional() @IsOptional() @IsString() university: string;
    @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(1950) graduationYear: number;
    @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) certifications: string[];
    @ApiPropertyOptional() @IsOptional() @ValidateNested() @Type(() => SalaryInfoDto) salary: SalaryInfoDto;
  }
  
  export class CreateEmployeeDto {
    @ApiProperty() @ValidateNested() @Type(() => PersonalInfoDto) personal: PersonalInfoDto;
    @ApiProperty() @ValidateNested() @Type(() => CompanyInfoDto) company: CompanyInfoDto;
    @ApiPropertyOptional() @IsOptional() @ValidateNested() @Type(() => ProfessionalInfoDto) professional: ProfessionalInfoDto;
    @ApiProperty() @IsString() @MinLength(8) @MaxLength(32) password: string;
    @ApiPropertyOptional({ enum: ['admin', 'hr', 'manager', 'employee'] })
    @IsOptional() @IsEnum(['admin', 'hr', 'manager', 'employee']) role: string;
  }