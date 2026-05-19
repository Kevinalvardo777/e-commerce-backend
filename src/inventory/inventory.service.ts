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

  async lowStock(companyId: string) {
    const products = await this.prisma.product.findMany({
      where: { companyId, active: true },
      include: { category: true },
      orderBy: [{ stock: 'asc' }, { name: 'asc' }]
    })

    return products
      .filter((product) => product.stock <= product.lowStockThreshold)
      .map((product) => ({
        id: product.id,
        code: product.code,
        name: product.name,
        category: product.category?.name,
        stock: product.stock,
        lowStockThreshold: product.lowStockThreshold,
        shortage: Math.max(product.lowStockThreshold - product.stock, 0),
        severity: product.stock === 0 ? 'agotado' : product.stock <= product.lowStockThreshold / 2 ? 'critico' : 'bajo'
      }))
  }

  async simulateLowStockEmail(companyId: string) {
    const items = await this.lowStock(companyId)
    return {
      success: true,
      to: 'compras@promerca.com',
      subject: `Alerta de stock bajo: ${items.length} productos`,
      sentAt: new Date().toISOString(),
      items
    }
  }

  async create(data: any) {
    return this.prisma.inventoryMovement.create({ data })
  }
}
