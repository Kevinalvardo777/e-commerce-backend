import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InvoiceProvider, InvoiceStatus, PrismaClient } from '@prisma/client'

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string) {
    return this.prisma.invoice.findMany({
      where: { companyId },
      include: { order: { include: { customer: true } } },
      orderBy: { updatedAt: 'desc' }
    })
  }

  async findByOrder(orderId: string) {
    return this.prisma.invoice.findUnique({
      where: { orderId },
      include: { order: { include: { customer: true } } }
    })
  }

  async simulateSend(orderId: string, provider: InvoiceProvider = InvoiceProvider.CONTIFICO) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { customer: true, items: { include: { product: true } }, invoice: true }
    })

    if (!order) throw new NotFoundException('Orden no encontrada')
    if (order.total <= 0) throw new BadRequestException('La orden no tiene total facturable')

    const now = new Date()
    const accessKey = this.buildAccessKey(order.orderNumber)
    const invoiceNumber = order.invoice?.invoiceNumber || `001-001-${String(Date.now()).slice(-9)}`
    const payload = {
      provider,
      customer: {
        name: order.customer.name,
        ruc: order.customer.ruc,
        email: order.customer.email
      },
      order: {
        orderNumber: order.orderNumber,
        subtotal: order.subtotal,
        discountAmount: order.discountAmount,
        taxableAmount: order.taxableAmount,
        taxRate: order.taxRate,
        taxAmount: order.taxAmount,
        total: order.total
      },
      items: order.items.map((item) => ({
        code: item.product.code,
        name: item.product.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total
      }))
    }

    return this.prisma.invoice.upsert({
      where: { orderId },
      update: {
        provider,
        status: InvoiceStatus.AUTORIZADO,
        invoiceNumber,
        accessKey,
        rideUrl: `/mock/rides/${invoiceNumber}.pdf`,
        xmlUrl: `/mock/xml/${accessKey}.xml`,
        providerPayload: payload,
        providerMessage: 'Comprobante simulado autorizado por proveedor externo.',
        sentAt: now,
        authorizedAt: now
      },
      create: {
        companyId: order.companyId,
        orderId,
        provider,
        status: InvoiceStatus.AUTORIZADO,
        invoiceNumber,
        accessKey,
        rideUrl: `/mock/rides/${invoiceNumber}.pdf`,
        xmlUrl: `/mock/xml/${accessKey}.xml`,
        providerPayload: payload,
        providerMessage: 'Comprobante simulado autorizado por proveedor externo.',
        sentAt: now,
        authorizedAt: now
      },
      include: { order: { include: { customer: true } } }
    })
  }

  async integrationHealth(companyId: string) {
    const [total, authorized, pending, failed, lastInvoices] = await Promise.all([
      this.prisma.invoice.count({ where: { companyId } }),
      this.prisma.invoice.count({ where: { companyId, status: InvoiceStatus.AUTORIZADO } }),
      this.prisma.invoice.count({ where: { companyId, status: { in: [InvoiceStatus.PENDIENTE, InvoiceStatus.ENVIADO] } } }),
      this.prisma.invoice.count({ where: { companyId, status: InvoiceStatus.ERROR } }),
      this.prisma.invoice.findMany({
        where: { companyId },
        include: { order: { include: { customer: true } } },
        orderBy: { updatedAt: 'desc' },
        take: 6
      })
    ])

    return {
      provider: 'CONTIFICO',
      mode: 'Simulacion',
      connected: true,
      lastSyncAt: new Date().toISOString(),
      totals: { total, authorized, pending, failed },
      lastInvoices
    }
  }

  private buildAccessKey(orderNumber: string) {
    const base = `${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${orderNumber.replace(/\D/g, '')}`.padEnd(49, '0')
    return base.slice(0, 49)
  }
}
