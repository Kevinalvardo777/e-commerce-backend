import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string, search?: string, categoryId?: string, page = 1, pageSize = 12) {
    const categoryName = categoryId === 'CONFECCION' ? 'CONFECCIÓN' : categoryId === 'PAPELERIA' ? 'PAPELERÍA' : categoryId
    const where: any = { companyId, active: true }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } }
      ]
    }
    if (categoryName) {
      where.category = { name: categoryName }
    }
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { images: true, category: true, subcategory: true },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      this.prisma.product.count({ where })
    ])
    return { items, total }
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id }, include: { images: true, category: true, subcategory: true } })
    if (!product) throw new NotFoundException('Producto no encontrado')
    return product
  }

  async create(data: any) {
    return this.prisma.product.create({ data })
  }

  async update(id: string, data: any) {
    return this.prisma.product.update({ where: { id }, data })
  }

  async remove(id: string) {
    await this.prisma.product.delete({ where: { id } })
    return { success: true }
  }
}
