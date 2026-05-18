import { Injectable } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaClient) {}

  async findMovements(companyId: string, productId?: string) {
    const where: any = { companyId }
    if (productId) where.productId = productId
    return this.prisma.inventoryMovement.findMany({ where, orderBy: { createdAt: 'desc' } })
  }

  async create(data: any) {
    return this.prisma.inventoryMovement.create({ data })
  }
}
