import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { SavingsGoalsService } from './savings-goals.service.js';
import { CreateSavingsGoalDto } from './dto/create-savings-goal.dto.js';
import { UpdateProgressDto } from './dto/update-progress.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@ApiTags('Savings Goals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('savings-goals')
export class SavingsGoalsController {
  constructor(
    private readonly savingsGoalsService: SavingsGoalsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Membuat target tabungan baru' })
  create(
    @Request() req: { user: { userId: string } },
    @Body() dto: CreateSavingsGoalDto,
  ) {
    return this.savingsGoalsService.create(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Melihat semua target tabungan' })
  findAll(@Request() req: { user: { userId: string } }) {
    return this.savingsGoalsService.findAll(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Melihat detail target tabungan' })
  findOne(
    @Param('id') id: string,
    @Request() req: { user: { userId: string } },
  ) {
    return this.savingsGoalsService.findOne(id, req.user.userId);
  }

  @Patch(':id/progress')
  @ApiOperation({ summary: 'Menambahkan progres tabungan' })
  updateProgress(
    @Param('id') id: string,
    @Request() req: { user: { userId: string } },
    @Body() dto: UpdateProgressDto,
  ) {
    return this.savingsGoalsService.updateProgress(
      id,
      req.user.userId,
      Number(dto.amount),
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus target tabungan' })
  remove(
    @Param('id') id: string,
    @Request() req: { user: { userId: string } },
  ) {
    return this.savingsGoalsService.remove(id, req.user.userId);
  }
}