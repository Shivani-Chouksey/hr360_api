import {
    Injectable, NotFoundException, ConflictException,
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { Model } from 'mongoose';
  import { Holiday, HolidayDocument } from './schemas/holiday.schema';
  import { CreateHolidayDto, UpdateHolidayDto } from './dto/create-holiday.dto';
  
  @Injectable()
  export class HolidayService {
    constructor(
      @InjectModel(Holiday.name)
      private readonly holidayModel: Model<HolidayDocument>,
    ) {}
  
    async create(dto: CreateHolidayDto, createdBy: string): Promise<HolidayDocument> {
      const existing = await this.holidayModel.findOne({ date: new Date(dto.date) });
      if (existing) throw new ConflictException(`A holiday already exists on ${dto.date}`);
  
      const date = new Date(dto.date);
      return new this.holidayModel({
        ...dto,
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        createdBy,
      }).save();
    }
  
    async createBulk(holidays: CreateHolidayDto[], createdBy: string) {
      const docs = holidays.map((h) => {
        const date = new Date(h.date);
        return { ...h, year: date.getFullYear(), month: date.getMonth() + 1, createdBy };
      });
      return this.holidayModel.insertMany(docs);
    }
  
    async findAll(query: { year?: number; month?: number; type?: string; location?: string }) {
      const { year, month, type, location } = query;
      const filter: any = { isActive: true };
  
      if (year) filter.year = year;
      if (month) filter.month = month;
      if (type) filter.type = type;
      if (location) {
        filter.$or = [
          { applicableLocations: { $in: [location] } },
          { applicableLocations: { $size: 0 } },
        ];
      }
  
      return this.holidayModel.find(filter).sort({ date: 1 });
    }
  
    async getCalendar(year: number) {
      const holidays = await this.holidayModel
        .find({ year, isActive: true }).sort({ date: 1 });
  
      const calendar: Record<number, HolidayDocument[]> = {};
      for (let m = 1; m <= 12; m++) calendar[m] = [];
      holidays.forEach((h) => calendar[h.month].push(h));
  
      return {
        year,
        totalHolidays: holidays.length,
        calendar,
      };
    }
  
    async findOne(id: string): Promise<HolidayDocument> {
      const holiday = await this.holidayModel.findById(id);
      if (!holiday) throw new NotFoundException('Holiday not found');
      return holiday;
    }
  
    async update(id: string, dto: UpdateHolidayDto): Promise<HolidayDocument> {
      if (dto.date) {
        const date = new Date(dto.date);
        (dto as any).year = date.getFullYear();
        (dto as any).month = date.getMonth() + 1;
      }
      const holiday = await this.holidayModel
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true });
      if (!holiday) throw new NotFoundException('Holiday not found');
      return holiday;
    }
  
    async remove(id: string) {
      const holiday = await this.holidayModel.findByIdAndDelete(id);
      if (!holiday) throw new NotFoundException('Holiday not found');
      return { message: 'Holiday deleted successfully' };
    }
  }