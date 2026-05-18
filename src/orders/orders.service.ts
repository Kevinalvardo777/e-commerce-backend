import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string, search?: string, page = 1, pageSize = 12) {
    const where: any = { companyId }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } }
      ]
    }
    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: { customer: true, user: true, items: { include: { product: true } } },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      this.prisma.order.count({ where })
    ])
    return { items, total }
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { customer: true, user: true, items: { include: { product: true } } }
    })
    if (!order) throw new NotFoundException('Pedido no encontrado')
    return order
  }

  async create(data: any) {
    const { items = [], userId, ...orderData } = data
    return this.prisma.order.create({
      data: {
        ...orderData,
        ...(userId && userId !== 'admin-id' ? { userId } : {}),
        items: { create: items }
      },
      include: { customer: true, items: true }
    })
  }

  async update(id: string, data: any) {
    return this.prisma.order.update({ where: { id }, data, include: { items: true } })
  }

  async remove(id: string) {
    await this.prisma.order.delete({ where: { id } })
    return { success: true }
  }
}
