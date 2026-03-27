import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EmployeeDocument = Employee & Document;

// ─── Sub-schemas ─────────────────────────────────────────────────────────────

@Schema({ _id: false })
class Address {
  @Prop({ required: true }) street: string;
  @Prop({ required: true }) city: string;
  @Prop({ required: true }) state: string;
  @Prop({ required: true }) country: string;
  @Prop({ required: true }) pincode: string;
}

@Schema({ _id: false })
class EmergencyContact {
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) relationship: string;
  @Prop({ required: true }) phone: string;
}

@Schema({ _id: false })
class PersonalInfo {
  @Prop({ required: true }) firstName: string;
  @Prop({ required: true }) lastName: string;
  @Prop({ required: true }) dateOfBirth: Date;
  @Prop({ required: true, enum: ['male', 'female', 'other'] }) gender: string;
  @Prop({ required: true }) nationality: string;
  @Prop() maritalStatus: string;
  @Prop() bloodGroup: string;
  @Prop({ required: true }) personalEmail: string;
  @Prop({ required: true }) phone: string;
  @Prop() alternatePhone: string;
  @Prop({ type: Address }) presentAddress: Address;
  @Prop({ type: Address }) permanentAddress: Address;
  @Prop({ type: EmergencyContact }) emergencyContact: EmergencyContact;
}

@Schema({ _id: false })
class CompanyInfo {
  @Prop({ required: true }) employeeId: string;
  @Prop({ required: true, unique: true }) companyEmail: string;
  @Prop({ required: true }) department: string;
  @Prop({ required: true }) designation: string;
  // @Prop({ required: true }) reportingManager: string;

  @Prop({ type: Types.ObjectId, ref: 'Employee', required: false })
  reportingManager?: Types.ObjectId;

  @Prop({ required: true }) location: string;
  @Prop({ required: true }) dateOfJoining: Date;
  @Prop({ enum: ['full-time', 'part-time', 'contract', 'intern'], default: 'full-time' }) employmentType: string;
  @Prop({ enum: ['active', 'inactive', 'terminated', 'on-notice'], default: 'active' }) status: string;
  @Prop() dateOfTermination: Date;
  @Prop({ default: false }) isProbation: boolean;
  @Prop() probationEndDate: Date;
  @Prop() workShift: string;
  @Prop() workLocation: string; // office / remote / hybrid
}

@Schema({ _id: false })
class SalaryInfo {
  @Prop({ required: true }) ctc: number;
  @Prop() basic: number;
  @Prop() hra: number;
  @Prop() specialAllowance: number;
  @Prop() pf: number;
  @Prop() esi: number;
  @Prop() gratuity: number;
  @Prop({ enum: ['monthly', 'weekly', 'bi-weekly'], default: 'monthly' }) payFrequency: string;
  @Prop() bankName: string;
  @Prop() accountNumber: string;
  @Prop() ifscCode: string;
  @Prop() panNumber: string;
}

@Schema({ _id: false })
class ProfessionalInfo {
  @Prop() totalExperience: number; // in years
  @Prop() previousCompany: string;
  @Prop() previousDesignation: string;
  @Prop({ type: [String] }) skills: string[];
  @Prop() highestQualification: string;
  @Prop() university: string;
  @Prop() graduationYear: number;
  @Prop({ type: [String] }) certifications: string[];
  @Prop({ type: SalaryInfo }) salary: SalaryInfo;
}

@Schema({ _id: false })
class EmployeeDoc {
  @Prop({ required: true }) documentType: string; // aadhar, pan, passport, offer-letter, etc.
  @Prop({ required: true }) documentNumber: string;
  @Prop() fileUrl: string;
  @Prop() expiryDate: Date;
  @Prop({ default: false }) isVerified: boolean;
  @Prop({ default: Date.now }) uploadedAt: Date;
}

@Schema({ _id: false })
class LeaveBalance {
  @Prop({ default: 12 }) annual: number;
  @Prop({ default: 12 }) sick: number;
  @Prop({ default: 12 }) casual: number;
  @Prop({ default: 2 }) maternity: number; // in months
  @Prop({ default: 1 }) paternity: number; // in months
  @Prop({ default: 0 }) compensatory: number;
  @Prop({ default: 0 }) unpaid: number;
}

// ─── Main Employee Schema ─────────────────────────────────────────────────────

@Schema({ timestamps: true, collection: 'employees' })
export class Employee {
  @Prop({ type: PersonalInfo, required: true }) personal: PersonalInfo;
  @Prop({ type: CompanyInfo, required: true }) company: CompanyInfo;
  @Prop({ type: ProfessionalInfo }) professional: ProfessionalInfo;
  @Prop({ type: [EmployeeDoc], default: [] }) documents: EmployeeDoc[];
  @Prop({ type: LeaveBalance, default: {} }) leaveBalance: LeaveBalance;

  // Auth fields
  @Prop({ required: true }) password: string;
  @Prop({ enum: ['admin', 'hr', 'manager', 'employee'], default: 'employee' }) role: string;
  @Prop() otp: string;
  @Prop() otpExpiresAt: Date;
  @Prop({ default: true }) isActive: boolean;
  @Prop() lastLogin: Date;
  @Prop() profilePicture: string;
}

export const EmployeeSchema = SchemaFactory.createForClass(Employee);

// Indexes
EmployeeSchema.index({ 'personal.personalEmail': 1 });
EmployeeSchema.index({ 'company.employeeId': 1 });
EmployeeSchema.index({ 'company.department': 1 });
EmployeeSchema.index({ 'company.status': 1 });