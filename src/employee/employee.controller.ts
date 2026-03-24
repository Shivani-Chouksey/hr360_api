import {
    Controller, Get, Post, Patch, Delete, Body, Param,
    Query, UseGuards, Request, HttpCode, HttpStatus,
  } from '@nestjs/common';
  import {
    ApiTags, ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse,
  } from '@nestjs/swagger';
  import { EmployeeService } from './employee.service';
  import { CreateEmployeeDto } from './dto/create-employee.dto';
  import { UpdateEmployeeDto } from './dto/update-employee.dto';
  
  
import { JwtAuthGuard } from 'src/auth/jwt-auth.guards';
import { RolesGuard } from 'src/common/guards/roles.guards';
import { Roles } from 'src/common/decorators/role.decorators';
  
  @ApiTags('Employees')
  @ApiBearerAuth()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  @Controller('employees')
  export class EmployeeController {
    constructor(private readonly employeeService: EmployeeService) {}
  
    // ── CREATE ──────────────────────────────────────────────────────────────────
    @Post()
    @Roles('admin', 'hr')
    @ApiOperation({ summary: 'Create new employee (Admin/HR only)' })
    @ApiResponse({ status: 201, description: 'Employee created successfully' })
    @ApiResponse({ status: 409, description: 'Employee already exists' })
    async create(@Body() dto: CreateEmployeeDto) {
      const employee = await this.employeeService.create(dto);
      const { password, otp, ...result } = (employee as any).toObject();
      return {
        statusCode: 201,
        message: 'Employee created successfully',
        data: result,
      };
    }
  
    // ── LIST ALL ─────────────────────────────────────────────────────────────────
    @Get()
    @Roles('admin', 'hr', 'manager')
    @ApiOperation({ summary: 'Get all employees with pagination & filters' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'department', required: false })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'search', required: false })
    @ApiQuery({ name: 'role', required: false })
    async findAll(@Query() query: any) {
      const result = await this.employeeService.findAll(query);
      return { statusCode: 200, message: 'Employees fetched', ...result };
    }
  
    // ── GET MY PROFILE ────────────────────────────────────────────────────────────
    @Get('me')
    @ApiOperation({ summary: 'Get logged-in employee profile' })
    async getMyProfile(@Request() req) {
      const employee = await this.employeeService.findOne(req.user.id);
      return { statusCode: 200, message: 'Profile fetched', data: employee };
    }
  
    // ── GET BY ID ─────────────────────────────────────────────────────────────────
    @Get(':id')
    @ApiOperation({ summary: 'Get employee by ID' })
    async findOne(@Param('id') id: string) {
      const employee = await this.employeeService.findOne(id);
      return { statusCode: 200, message: 'Employee fetched', data: employee };
    }
  
    // ── UPDATE ────────────────────────────────────────────────────────────────────
    @Patch(':id')
    @Roles('admin', 'hr')
    @ApiOperation({ summary: 'Update employee (Admin/HR only)' })
    async update(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
      const employee = await this.employeeService.update(id, dto);
      return { statusCode: 200, message: 'Employee updated', data: employee };
    }
  
    // ── ADD DOCUMENT ──────────────────────────────────────────────────────────────
    @Post(':id/documents')
    @Roles('admin', 'hr')
    @ApiOperation({ summary: 'Add document to employee' })
    async addDocument(@Param('id') id: string, @Body() doc: any) {
      const employee = await this.employeeService.addDocument(id, doc);
      return { statusCode: 200, message: 'Document added', data: employee };
    }
  
    // ── DELETE ────────────────────────────────────────────────────────────────────
    @Delete(':id')
    @Roles('admin')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Delete employee (Admin only)' })
    async remove(@Param('id') id: string) {
      return this.employeeService.remove(id);
    }
  }