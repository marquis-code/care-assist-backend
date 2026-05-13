import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { ErrandsService } from './errands.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ErrandStatus } from './schemas/errand.schema';

@ApiTags('errands')
@Controller('errands')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ErrandsController {
  constructor(private readonly errandsService: ErrandsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new errand' })
  async create(@Request() req: any, @Body() errandData: any) {
    return this.errandsService.createErrand({
      ...errandData,
      patient: req.user.userId,
    });
  }

  @Get()
  @ApiOperation({ summary: 'List all errands' })
  async findAll() {
    return this.errandsService.findAll();
  }

  @Get('my-errands')
  @ApiOperation({ summary: 'Get current user errands' })
  async findMyErrands(@Request() req: any) {
    if (req.user.role === 'staff') {
      return this.errandsService.findByStaff(req.user.userId);
    }
    return this.errandsService.findByPatient(req.user.userId);
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Assign staff to an errand' })
  async assign(@Param('id') id: string, @Request() req: any) {
    return this.errandsService.assignStaff(id, req.user.userId);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update errand status' })
  async updateStatus(@Param('id') id: string, @Body('status') status: ErrandStatus) {
    return this.errandsService.updateStatus(id, status);
  }
}
