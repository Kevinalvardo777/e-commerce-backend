import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string) {
    return this.prisma.category.findMany({ where: { companyId }, orderBy: { displayOrder: 'asc' } })
  }

  async create(data: any) {
    return this.prisma.category.create({ data })
  }

  async update(id: string, data: any) {
    return this.prisma.category.update({ where: { id }, data })
  }

  async remove(id: string) {
    await this.prisma.category.delete({ where: { id } })
    return { success: true }
  }
}
