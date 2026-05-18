import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaClient, OrderStatus, PriceType } from '@prisma/client'

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaClient) {}

  async getCart(companyId: string, userId: string) {
    const cart = await this.prisma.cart.findFirst({
      where: { companyId, userId },
      include: { items: { include: { product: true } } }
    })
    if (!cart) {
      return this.prisma.cart.create({ data: { companyId, userId } })
    }
    return cart
  }

  async addItem(cartId: string, data: any) {
    const product = await this.prisma.product.findUnique({ where: { id: data.productId } })
    if (!product) throw new NotFoundException('Producto no encontrado')
    const priceType = data.priceType || PriceType.PVP1
    const unitPrice = priceType === PriceType.PVP2 ? product.price2 : product.price1
    const quantity = data.quantity || 1
    const subtotal = unitPrice * quantity
    const total = subtotal - (data.discountAmount || 0)

    return this.prisma.cartItem.create({
      data: {
        cartId,
        productId: product.id,
        quantity,
        priceType,
        unitPrice,
        discountPercent: data.discountPercent || 0,
        discountAmount: data.discountAmount || 0,
        subtotal,
        total,
        detailLabel: data.detailLabel || `${product.name} x${quantity}`
      },
      include: { product: true }
    })
  }

  async updateItem(cartId: string, itemId: string, data: any) {
    const item = await this.prisma.cartItem.findUnique({ where: { id: itemId } })
    if (!item || item.cartId !== cartId) throw new NotFoundException('Item de carrito no encontrado')
    const quantity = data.quantity ?? item.quantity
    const unitPrice = data.unitPrice ?? item.unitPrice
    const subtotal = unitPrice * quantity
    const total = subtotal - (data.discountAmount ?? item.discountAmount)
    return this.prisma.cartItem.update({
      where: { id: itemId },
      data: {
        quantity,
        priceType: data.priceType || item.priceType,
        unitPrice,
        discountPercent: data.discountPercent ?? item.discountPercent,
        discountAmount: data.discountAmount ?? item.discountAmount,
        subtotal,
        total,
        detailLabel: data.detailLabel || item.detailLabel
      },
      include: { product: true }
    })
  }

  async removeItem(cartId: string, itemId: string) {
    const item = await this.prisma.cartItem.findUnique({ where: { id: itemId } })
    if (!item || item.cartId !== cartId) throw new NotFoundException('Item de carrito no encontrado')
    await this.prisma.cartItem.delete({ where: { id: itemId } })
    return { success: true }
  }

  async convertToOrder(cartId: string, customerId: string, userId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: { items: { include: { product: true } } }
    })
    if (!cart) throw new NotFoundException('Carrito no encontrado')
    const customer = await this.prisma.customer.findUnique({ where: { id: customerId } })
    if (!customer) throw new NotFoundException('Cliente no encontrado')

    const items = cart.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      priceType: item.priceType,
      unitPrice: item.unitPrice,
      discountPercent: item.discountPercent,
      discountAmount: item.discountAmount,
      subtotal: item.subtotal,
      total: item.total
    }))

    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
    const discountAmount = items.reduce((sum, item) => sum + item.discountAmount, 0)
    const total = items.reduce((sum, item) => sum + item.total, 0)

    const order = await this.prisma.order.create({
      data: {
        orderNumber: `COTIZACION${Date.now()}`,
        companyId: cart.companyId,
        customerId: customer.id,
        userId,
        status: OrderStatus.COTIZACION_CREADA,
        terms: '30 días',
        subtotal,
        discountPercent: 0,
        discountAmount,
        total,
        notes: 'Pedido creado desde carrito',
        items: { create: items }
      },
      include: { items: true }
    })

    await this.prisma.cartItem.deleteMany({ where: { cartId } })
    return order
  }
}
