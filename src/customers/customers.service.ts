import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string, search?: string, filters?: any, page = 1, pageSize = 12) {
    const where: any = { companyId }
    if (search) {
      where.OR = [{ name: { contains: search, mode: 'insensitive' } }, { clientCode: { contains: search, mode: 'insensitive' } }]
    }
    if (filters?.province) where.province = filters.province
    if (filters?.canton) where.canton = filters.canton
    if (filters?.customerType) where.customerType = filters.customerType
    const [items, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      this.prisma.customer.count({ where })
    ])
    return { items, total }
  }

  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({ where: { id } })
    if (!customer) throw new NotFoundException('Cliente no encontrado')
    return customer
  }

  async create(data: any) {
    return this.prisma.customer.create({ data })
  }

  async update(id: string, data: any) {
    return this.prisma.customer.update({ where: { id }, data })
  }

  async remove(id: string) {
    await this.prisma.customer.delete({ where: { id } })
    return { success: true }
  }
}
