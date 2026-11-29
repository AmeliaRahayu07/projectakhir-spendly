
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { BudgetsService } from './budgets.service.js';
import { CreateBudgetDto } from './dto/create-budget.dto.js';
import { UpdateBudgetDto } from './dto/update-budget.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@ApiTags('Budgets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('budgets')
export class BudgetsController {
  constructor(
    private readonly budgetsService: BudgetsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Membuat anggaran bulanan' })
  create(
    @Request() req: { user: { userId: string } },
    @Body() dto: CreateBudgetDto,
  ) {
    return this.budgetsService.create(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Melihat semua anggaran' })
  findAll(@Request() req: { user: { userId: string } }) {
    return this.budgetsService.findAll(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Melihat detail anggaran' })
  findOne(
    @Param('id') id: string,
    @Request() req: { user: { userId: string } },
  ) {
    return this.budgetsService.findOne(id, req.user.userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mengubah data anggaran' })
  update(
    @Param('id') id: string,
    @Request() req: { user: { userId: string } },
    @Body() dto: UpdateBudgetDto,
  ) {
    return this.budgetsService.update(
      id,
      req.user.userId,
      dto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus anggaran' })
  remove(
    @Param('id') id: string,
    @Request() req: { user: { userId: string } },
  ) {
    return this.budgetsService.remove(id, req.user.userId);
  }
}
