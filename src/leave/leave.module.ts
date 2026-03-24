import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LeaveController } from './leave.controller';
import { Leave, LeaveSchema } from './schemas/leave.schema';
import { Employee, EmployeeSchema } from '../employee/schemas/employee.schema';
import { LeaveService } from './leave.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Leave.name, schema: LeaveSchema },
      { name: Employee.name, schema: EmployeeSchema },
    ]),
  ],
  controllers: [LeaveController],
  providers: [LeaveService],
})
export class LeaveModule {}