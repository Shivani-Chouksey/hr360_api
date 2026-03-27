import {
    Controller, Get, Post, Patch, Body, Param, Query,
    UseGuards, Request, HttpCode, HttpStatus,
  } from '@nestjs/common';
  import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
  import { LeaveService } from './leave.service';
  import { ApplyLeaveDto, UpdateLeaveDto, UpdateLeaveStatusDto } from './dto/apply-leave.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guards';
import { RolesGuard } from 'src/common/guards/roles.guards';
import { Roles } from 'src/common/decorators/role.decorators';
  
  
  @ApiTags('Leave')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Controller('leaves')
  export class LeaveController {
    constructor(private readonly leaveService: LeaveService) {}
  
    @Post('apply')
    @ApiOperation({ summary: 'Apply for leave' })
    async apply(@Request() req, @Body() dto: ApplyLeaveDto) {
      const leave = await this.leaveService.apply(req.user.id, dto);
      return { statusCode: 201, message: 'Leave applied successfully', data: leave };
    }
  
    @Get()
    @Roles('admin', 'hr', 'manager')
    @ApiOperation({ summary: 'Get all leave requests (Admin/HR/Manager)' })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @ApiQuery({ name: 'status', required: false, enum: ['pending', 'approved', 'rejected', 'cancelled', 'withdrawn'] })
    @ApiQuery({ name: 'leaveType', required: false })
    @ApiQuery({ name: 'employeeId', required: false })
    @ApiQuery({ name: 'fromDate', required: false })
    @ApiQuery({ name: 'toDate', required: false })
    async findAll(@Query() query: any) {
      const result = await this.leaveService.findAll(query);
      return { statusCode: 200, message: 'Leaves fetched', ...result };
    }
  
    @Get('my-leaves')
    @ApiOperation({ summary: 'Get my leave requests' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'leaveType', required: false })
    async getMyLeaves(@Request() req, @Query() query: any) {
      const result = await this.leaveService.findMyLeaves(req.user.id, query);
      return { statusCode: 200, message: 'My leaves fetched', ...result };
    }

       @Get('approval-req')
    @ApiOperation({ summary: 'Get All Approval req ' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'leaveType', required: false })
    async getApprovalReq(@Request() req, @Query() query: any) {
      const result = await this.leaveService.getApprovalReq(req.user.id, query);
      return { statusCode: 200, message: 'My Prroval Leave Req fetched', ...result };
    }
  
  
    @Get('balance')
    @ApiOperation({ summary: 'Get my leave balance' })
    async getBalance(@Request() req) {
      const balance = await this.leaveService.getLeaveBalance(req.user.id);
      return { statusCode: 200, message: 'Leave balance', data: balance };
    }
  
    @Get(':id')
    @ApiOperation({ summary: 'Get leave by ID' })
    async findOne(@Param('id') id: string) {
      const leave = await this.leaveService.findOne(id);
      return { statusCode: 200, data: leave };
    }
  
    @Patch(':id')
    @ApiOperation({ summary: 'Modify my pending leave request' })
    async update(@Param('id') id: string, @Request() req, @Body() dto: UpdateLeaveDto) {
      const leave = await this.leaveService.update(id, req.user.id, dto);
      return { statusCode: 200, message: 'Leave updated', data: leave };
    }
  
    @Patch(':id/status')
    @Roles('admin', 'hr', 'manager')
    @ApiOperation({ summary: 'Approve or Reject leave (Admin/HR/Manager)' })
    async updateStatus(
      @Param('id') id: string,
      @Request() req,
      @Body() dto: UpdateLeaveStatusDto,
    ) {
      const approverName = req.user.name || 'Manager';
      const leave = await this.leaveService.updateStatus(id, req.user.id, approverName, dto);
      return { statusCode: 200, message: `Leave ${dto.status}`, data: leave };
    }
  
    @Patch(':id/withdraw')
    @ApiOperation({ summary: 'Withdraw my leave request' })
    async withdraw(@Param('id') id: string, @Request() req) {
      const leave = await this.leaveService.withdraw(id, req.user.id);
      return { statusCode: 200, message: 'Leave withdrawn', data: leave };
    }
  }