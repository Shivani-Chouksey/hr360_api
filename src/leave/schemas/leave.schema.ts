import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type LeaveDocument = Leave & Document;

@Schema({ _id: false })
class ApproverInfo {
  @Prop({ type: Types.ObjectId, ref: 'Employee' }) approverId: Types.ObjectId;
  @Prop() approverName: string;
  @Prop() remarks: string;
  @Prop() actionAt: Date;
}

@Schema({ timestamps: true, collection: 'leaves' })
export class Leave {
  @Prop({ type: Types.ObjectId, ref: 'Employee', required: true }) employeeId: Types.ObjectId;
  @Prop({ required: true }) employeeCode: string;
  @Prop({ required: true }) employeeName: string;

  @Prop({
    required: true,
    enum: ['annual', 'sick', 'casual', 'maternity', 'paternity', 'compensatory', 'unpaid'],
  }) leaveType: string;

  @Prop({ required: true }) fromDate: Date;
  @Prop({ required: true }) toDate: Date;
  @Prop({ required: true, min: 0.5 }) totalDays: number;
  @Prop({ enum: ['full-day', 'first-half', 'second-half'], default: 'full-day' }) dayType: string;

  @Prop({ required: true, minlength: 10 }) reason: string;
  @Prop({ type: [String], default: [] }) attachments: string[]; // document URLs

  @Prop({
    enum: ['pending', 'approved', 'rejected', 'cancelled', 'withdrawn'],
    default: 'pending',
  }) status: string;

  @Prop({ type: ApproverInfo }) approverInfo: ApproverInfo;
  @Prop() cancellationReason: string;
    @Prop({ type: Types.ObjectId, ref: 'Employee' }) approverId: Types.ObjectId;
}


export const LeaveSchema = SchemaFactory.createForClass(Leave);
LeaveSchema.index({ employeeId: 1 });
LeaveSchema.index({ status: 1 });
LeaveSchema.index({ fromDate: 1, toDate: 1 });