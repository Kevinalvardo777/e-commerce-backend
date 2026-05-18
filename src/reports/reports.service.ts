import { Injectable } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaClient) {}

  async salesByMonth(companyId: string) {
    return this.prisma.order.groupBy({
      by: ['currentDate'],
      where: { companyId },
      _sum: { total: true }
    })
  }

  async topProducts(companyId: string) {
    return this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { companyId } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 10
    })
  }
}
