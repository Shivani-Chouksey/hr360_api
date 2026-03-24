import {
    Injectable, NotFoundException, ConflictException,
    BadRequestException, InternalServerErrorException,
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { Model } from 'mongoose';
  import * as bcrypt from 'bcryptjs';
  import { Employee, EmployeeDocument } from './schemas/employee.schema';
  import { CreateEmployeeDto } from './dto/create-employee.dto';
  import { UpdateEmployeeDto } from './dto/update-employee.dto';
  
  @Injectable()
  export class EmployeeService {
    constructor(
      @InjectModel(Employee.name)
      private readonly employeeModel: Model<EmployeeDocument>,
    ) {}
  
    async create(dto: CreateEmployeeDto): Promise<EmployeeDocument> {
      // Check duplicates
      const exists = await this.employeeModel.findOne({
        $or: [
          { 'personal.personalEmail': dto.personal.personalEmail },
          { 'company.companyEmail': dto.company.companyEmail },
          { 'company.employeeId': dto.company.employeeId },
        ],
      });
  
      if (exists) {
        throw new ConflictException(
          'Employee with same email or employee ID already exists',
        );
      }
  
      const hashedPassword = await bcrypt.hash(dto.password, 12);
  
      const employee = new this.employeeModel({
        ...dto,
        password: hashedPassword,
      });
  
      return employee.save();
    }
  
    async findAll(query: {
      page?: number;
      limit?: number;
      department?: string;
      status?: string;
      search?: string;
      role?: string;
    }) {
      const { page = 1, limit = 10, department, status, search, role } = query;
      const skip = (page - 1) * limit;
  
      const filter: any = {};
      if (department) filter['company.department'] = department;
      if (status) filter['company.status'] = status;
      if (role) filter.role = role;
      if (search) {
        filter.$or = [
          { 'personal.firstName': { $regex: search, $options: 'i' } },
          { 'personal.lastName': { $regex: search, $options: 'i' } },
          { 'company.employeeId': { $regex: search, $options: 'i' } },
          { 'company.companyEmail': { $regex: search, $options: 'i' } },
        ];
      }
  
      const [data, total] = await Promise.all([
        this.employeeModel
          .find(filter)
          .select('-password -otp -otpExpiresAt')
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 }),
        this.employeeModel.countDocuments(filter),
      ]);
  
      return {
        data,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    }
  
    async findOne(id: string): Promise<EmployeeDocument> {
      const employee = await this.employeeModel
        .findById(id)
        .select('-password -otp -otpExpiresAt');
  
      if (!employee) throw new NotFoundException('Employee not found');
      return employee;
    }
  
    async findByEmail(email: string): Promise<EmployeeDocument | null> {
      return this.employeeModel.findOne({
        $or: [
          { 'personal.personalEmail': email },
          { 'company.companyEmail': email },
        ],
      });
    }
  
    async update(id: string, dto: UpdateEmployeeDto): Promise<EmployeeDocument> {
      if (!Object.keys(dto).length) {
        throw new BadRequestException('No fields to update');
      }
  
      const employee = await this.employeeModel
        .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
        .select('-password -otp -otpExpiresAt');
  
      if (!employee) throw new NotFoundException('Employee not found');
      return employee;
    }
  
    async remove(id: string): Promise<{ message: string }> {
      const employee = await this.employeeModel.findByIdAndDelete(id);
      if (!employee) throw new NotFoundException('Employee not found');
      return { message: 'Employee deleted successfully' };
    }
  
    async addDocument(id: string, doc: any): Promise<EmployeeDocument> {
      const employee = await this.employeeModel.findByIdAndUpdate(
        id,
        { $push: { documents: doc } },
        { new: true },
      ).select('-password -otp -otpExpiresAt');
  
      if (!employee) throw new NotFoundException('Employee not found');
      return employee;
    }
  
    async updateLeaveBalance(
      id: string,
      leaveType: string,
      days: number,
    ): Promise<void> {
      await this.employeeModel.findByIdAndUpdate(id, {
        $inc: { [`leaveBalance.${leaveType}`]: -days },
      });
    }
  }