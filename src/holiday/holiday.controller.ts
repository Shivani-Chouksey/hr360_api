import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { HolidayService } from './holiday.service';
import { CreateHolidayDto, UpdateHolidayDto } from './dto/create-holiday.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guards';
import { RolesGuard } from 'src/common/guards/roles.guards';
import { Roles } from 'src/common/decorators/role.decorators';

@ApiTags('Holiday')
// @ApiBearerAuth()
// @UseGuards(JwtAuthGuard, RolesGuard)
@Controller('holidays')
export class HolidayController {
  constructor(private readonly holidayService: HolidayService) {}

  @Post()
  @Roles('admin', 'hr')
  @ApiOperation({ summary: 'Create a holiday (Admin/HR only)' })
  async create(@Body() dto: CreateHolidayDto, @Request() req) {
    const holiday = await this.holidayService.create(dto, req.user.id);
    return { statusCode: 201, message: 'Holiday created', data: holiday };
  }

  @Post('bulk')
  @Roles('admin', 'hr')
  @ApiOperation({ summary: 'Bulk create holidays for a year' })
  async createBulk(
    @Body() body: { holidays: CreateHolidayDto[] },
    @Request() req,
  ) {
    const result = await this.holidayService.createBulk(
      body.holidays,
      req.user.id,
    );
    return {
      statusCode: 201,
      message: `${result.length} holidays created`,
      data: result,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all holidays with filters' })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['national', 'regional', 'optional', 'company'],
  })
  @ApiQuery({ name: 'location', required: false })
  async findAll(@Query() query: any) {
    const data = await this.holidayService.findAll(query);
    return { statusCode: 200, data };
  }

  @Get('calendar/:year')
  @ApiOperation({ summary: 'Get full year holiday calendar grouped by month' })
  async getCalendar(@Param('year') year: number) {
    const data = await this.holidayService.getCalendar(+year);
    return { statusCode: 200, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get holiday by ID' })
  async findOne(@Param('id') id: string) {
    const holiday = await this.holidayService.findOne(id);
    return { statusCode: 200, data: holiday };
  }

  @Patch(':id')
  @Roles('admin', 'hr')
  @ApiOperation({ summary: 'Update a holiday' })
  async update(@Param('id') id: string, @Body() dto: UpdateHolidayDto) {
    const holiday = await this.holidayService.update(id, dto);
    return { statusCode: 200, message: 'Holiday updated', data: holiday };
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Delete a holiday (Admin only)' })
  async remove(@Param('id') id: string) {
    return this.holidayService.remove(id);
  }
}
