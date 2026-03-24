import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HolidayDocument = Holiday & Document;

@Schema({ timestamps: true, collection: 'holidays' })
export class Holiday {
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) date: Date;
  @Prop({ required: true }) year: number;
  @Prop({ required: true }) month: number;
  @Prop({ enum: ['national', 'regional', 'optional', 'company'], required: true }) type: string;
  @Prop() description: string;
  @Prop({ type: [String], default: [] }) applicableLocations: string[];
  @Prop({ default: true }) isActive: boolean;
  @Prop() createdBy: string;
}

export const HolidaySchema = SchemaFactory.createForClass(Holiday);
HolidaySchema.index({ date: 1 });
HolidaySchema.index({ year: 1, month: 1 });