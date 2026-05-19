import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { PriceType, PrismaClient } from '@prisma/client'

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaClient) {}

  private roundMoney(value: number) {
    return Math.round((value + Number.EPSILON) * 100) / 100
  }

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
        include: { customer: true, user: true, invoice: true, items: { include: { product: true } } },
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
      include: { customer: true, user: true, invoice: true, items: { include: { product: true } } }
    })
    if (!order) throw new NotFoundException('Pedido no encontrado')
    return order
  }

  async create(data: any) {
    const { items = [], userId, companyId, customerId, orderDiscountPercent = 0, ...orderData } = data
    if (!companyId) throw new BadRequestException('La empresa es requerida')
    if (!customerId) throw new BadRequestException('El cliente es requerido')
    if (!items.length) throw new BadRequestException('La orden debe tener al menos un producto')

    const [company, customer, products] = await Promise.all([
      this.prisma.company.findUnique({ where: { id: companyId } }),
      this.prisma.customer.findUnique({ where: { id: customerId } }),
      this.prisma.product.findMany({
        where: {
          companyId,
          id: { in: items.map((item: any) => item.productId) }
        }
      })
    ])

    if (!company) throw new BadRequestException('Empresa no encontrada')
    if (!customer) throw new BadRequestException('Cliente no encontrado')

    const productById = new Map(products.map((product) => [product.id, product]))
    const calculatedItems: Array<{
      productId: string
      quantity: number
      priceType: PriceType
      unitPrice: number
      discountPercent: number
      discountAmount: number
      subtotal: number
      total: number
    }> = items.map((item: any) => {
      const product = productById.get(item.productId)
      if (!product) throw new BadRequestException(`Producto no encontrado: ${item.productId}`)

      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity <= 0) throw new BadRequestException(`Cantidad inválida para ${product.name}`)
      if (quantity > product.stock) throw new BadRequestException(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}`)

      const priceType = item.priceType === PriceType.PVP2 ? PriceType.PVP2 : PriceType.PVP1
      const unitPrice = priceType === PriceType.PVP2 ? product.price2 : product.price1
      const discountPercent = Math.min(Math.max(Number(item.discountPercent ?? product.discount ?? 0), 0), 100)
      const subtotal = this.roundMoney(unitPrice * quantity)
      const discountAmount = this.roundMoney(subtotal * (discountPercent / 100))
      const total = this.roundMoney(subtotal - discountAmount)

      return {
        productId: product.id,
        quantity,
        priceType,
        unitPrice,
        discountPercent,
        discountAmount,
        subtotal,
        total
      }
    })

    const subtotal = this.roundMoney(calculatedItems.reduce((sum: number, item) => sum + item.subtotal, 0))
    const itemDiscountAmount = this.roundMoney(calculatedItems.reduce((sum: number, item) => sum + item.discountAmount, 0))
    const safeOrderDiscountPercent = Math.min(Math.max(Number(orderDiscountPercent ?? orderData.discountPercent ?? 0), 0), 100)
    const orderDiscountAmount = this.roundMoney((subtotal - itemDiscountAmount) * (safeOrderDiscountPercent / 100))
    const discountAmount = this.roundMoney(itemDiscountAmount + orderDiscountAmount)
    const taxableAmount = this.roundMoney(subtotal - discountAmount)
    const taxRate = Number(company.taxRate ?? 15)
    const taxAmount = this.roundMoney(taxableAmount * (taxRate / 100))
    const total = this.roundMoney(taxableAmount + taxAmount)
    const availableCredit = this.roundMoney(customer.creditLimit - customer.outstandingBalance)

    if (customer.creditLimit > 0 && total > availableCredit) {
      throw new BadRequestException(`La orden supera el crédito disponible del cliente. Disponible: $${availableCredit.toFixed(2)}`)
    }

    return this.prisma.order.create({
      data: {
        ...orderData,
        companyId,
        customerId,
        terms: orderData.terms || customer.paymentTerms,
        subtotal,
        discountPercent: safeOrderDiscountPercent,
        discountAmount,
        taxableAmount,
        taxRate,
        taxAmount,
        total,
        ...(userId && userId !== 'admin-id' ? { userId } : {}),
        items: { create: calculatedItems }
      },
      include: { customer: true, invoice: true, items: { include: { product: true } } }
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
