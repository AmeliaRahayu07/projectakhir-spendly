import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Category,
  CategoryType,
} from './entities/category.entity.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(data: Partial<Category>): Promise<Category> {
    const existing = await this.categoryRepository.findOne({
      where: { name: data.name, type: data.type },
    });

    if (existing) {
      throw new ConflictException('Kategori sudah tersedia');
    }

    const category = this.categoryRepository.create(data);
    return this.categoryRepository.save(category);
  }

  async findAll(type?: CategoryType): Promise<Category[]> {
    return this.categoryRepository.find({
      where: type ? { type } : {},
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    return category;
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);
  }
}