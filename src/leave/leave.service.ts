import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Leave, LeaveDocument } from './schemas/leave.schema';
import { Employee, EmployeeDocument } from '../employee/schemas/employee.schema';
import { ApplyLeaveDto, UpdateLeaveDto, UpdateLeaveStatusDto } from './dto/apply-leave.dto';
import  moment from 'moment';

@Injectable()
export class LeaveService {
  constructor(
    @InjectModel(Leave.name) private readonly leaveModel: Model<LeaveDocument>,
    @InjectModel(Employee.name) private readonly employeeModel: Model<EmployeeDocument>,
  ) {}

  private calculateWorkingDays(from: Date, to: Date, dayType: string): number {
    if (dayType !== 'full-day') return 0.5;
    let count = 0;
    const current = moment(from);
    const end = moment(to);
    while (current.isSameOrBefore(end)) {
      if (current.day() !== 0 && current.day() !== 6) count++;
      current.add(1, 'day');
    }
    return count;
  }

  async apply(employeeId: string, dto: ApplyLeaveDto): Promise<LeaveDocument> {
    const employee = await this.employeeModel.findById(employeeId);
    if (!employee) throw new NotFoundException('Employee not found');

    const from = new Date(dto.fromDate);
    const to = new Date(dto.toDate);

    if (from > to) throw new BadRequestException('From date must be before to date');
    if (from < new Date()) throw new BadRequestException('Cannot apply for past dates');

    const totalDays = this.calculateWorkingDays(from, to, dto.dayType || 'full-day');

    // Check leave balance
    const balance = (employee as any).leaveBalance;
    const leaveKey = dto.leaveType;
    if (balance[leaveKey] !== undefined && balance[leaveKey] < totalDays) {
      throw new BadRequestException(
        `Insufficient ${dto.leaveType} leave balance. Available: ${balance[leaveKey]} days`,
      );
    }

    // Check overlapping
    const overlap = await this.leaveModel.findOne({
      employeeId,
      status: { $in: ['pending', 'approved'] },
      $or: [{ fromDate: { $lte: to }, toDate: { $gte: from } }],
    });

    if (overlap) {
      throw new BadRequestException('You have an overlapping leave request for this period');
    }

    const leave = new this.leaveModel({
      employeeId,
      employeeCode: (employee as any).company.employeeId,
      employeeName: `${(employee as any).personal.firstName} ${(employee as any).personal.lastName}`,
      ...dto,
      totalDays,
    });

    return leave.save();
  }

  async findAll(query: {
    page?: number; limit?: number; employeeId?: string;
    status?: string; leaveType?: string; fromDate?: string; toDate?: string;
  }) {
    const { page = 1, limit = 10, employeeId, status, leaveType, fromDate, toDate } = query;
    const filter: any = {};

    if (employeeId) filter.employeeId = new Types.ObjectId(employeeId);
    if (status) filter.status = status;
    if (leaveType) filter.leaveType = leaveType;
    if (fromDate) filter.fromDate = { $gte: new Date(fromDate) };
    if (toDate) filter.toDate = { $lte: new Date(toDate) };

    const [data, total] = await Promise.all([
      this.leaveModel.find(filter).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 })
        .populate('employeeId', 'personal.firstName personal.lastName company.employeeId company.department'),
      this.leaveModel.countDocuments(filter),
    ]);

    return { data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findMyLeaves(employeeId: string, query: any) {
    return this.findAll({ ...query, employeeId });
  }

  async findOne(id: string): Promise<LeaveDocument> {
    const leave = await this.leaveModel.findById(id)
      .populate('employeeId', '-password -otp');
    if (!leave) throw new NotFoundException('Leave request not found');
    return leave;
  }

  async update(id: string, employeeId: string, dto: UpdateLeaveDto): Promise<LeaveDocument> {
    const leave = await this.leaveModel.findById(id);
    if (!leave) throw new NotFoundException('Leave not found');
    if (leave.employeeId.toString() !== employeeId)
      throw new ForbiddenException('You can only update your own leave requests');
    if (leave.status !== 'pending')
      throw new BadRequestException('Only pending leaves can be modified');

    if (dto.fromDate && dto.toDate) {
      const totalDays = this.calculateWorkingDays(
        new Date(dto.fromDate), new Date(dto.toDate), 'full-day',
      );
      (dto as any).totalDays = totalDays;
    }

    Object.assign(leave, dto);
    return leave.save();
  }

  async updateStatus(
    id: string, approverId: string, approverName: string, dto: UpdateLeaveStatusDto,
  ): Promise<LeaveDocument> {
    const leave = await this.leaveModel.findById(id);
    if (!leave) throw new NotFoundException('Leave not found');
    if (leave.status !== 'pending')
      throw new BadRequestException(`Leave is already ${leave.status}`);

    leave.status = dto.status as any;
    leave.approverInfo = {
      approverId: new Types.ObjectId(approverId) as any,
      approverName,
      remarks: dto.remarks || '',
      actionAt: new Date(),
    };

    if (dto.status === 'approved') {
      await this.employeeModel.findByIdAndUpdate(leave.employeeId, {
        $inc: { [`leaveBalance.${leave.leaveType}`]: -leave.totalDays },
      });
    }

    return leave.save();
  }

  async withdraw(id: string, employeeId: string): Promise<LeaveDocument> {
    const leave = await this.leaveModel.findById(id);
    if (!leave) throw new NotFoundException('Leave not found');
    if (leave.employeeId.toString() !== employeeId)
      throw new ForbiddenException('You can only withdraw your own leaves');
    if (!['pending', 'approved'].includes(leave.status))
      throw new BadRequestException('Cannot withdraw this leave');

    if (leave.status === 'approved') {
      await this.employeeModel.findByIdAndUpdate(leave.employeeId, {
        $inc: { [`leaveBalance.${leave.leaveType}`]: +leave.totalDays },
      });
    }

    leave.status = 'withdrawn' as any;
    return leave.save();
  }

  async getLeaveBalance(employeeId: string) {
    const employee = await this.employeeModel.findById(employeeId).select('leaveBalance');
    if (!employee) throw new NotFoundException('Employee not found');
    return employee.leaveBalance;
  }
}