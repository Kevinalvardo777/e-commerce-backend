"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicesService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let InvoicesService = class InvoicesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(companyId) {
        return this.prisma.invoice.findMany({
            where: { companyId },
            include: { order: { include: { customer: true } } },
            orderBy: { updatedAt: 'desc' }
        });
    }
    async findByOrder(orderId) {
        return this.prisma.invoice.findUnique({
            where: { orderId },
            include: { order: { include: { customer: true } } }
        });
    }
    async simulateSend(orderId, provider = client_1.InvoiceProvider.CONTIFICO) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { customer: true, items: { include: { product: true } }, invoice: true }
        });
        if (!order)
            throw new common_1.NotFoundException('Orden no encontrada');
        if (order.total <= 0)
            throw new common_1.BadRequestException('La orden no tiene total facturable');
        const now = new Date();
        const accessKey = this.buildAccessKey(order.orderNumber);
        const invoiceNumber = order.invoice?.invoiceNumber || `001-001-${String(Date.now()).slice(-9)}`;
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
        };
        return this.prisma.invoice.upsert({
            where: { orderId },
            update: {
                provider,
                status: client_1.InvoiceStatus.AUTORIZADO,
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
                status: client_1.InvoiceStatus.AUTORIZADO,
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
        });
    }
    async integrationHealth(companyId) {
        const [total, authorized, pending, failed, lastInvoices] = await Promise.all([
            this.prisma.invoice.count({ where: { companyId } }),
            this.prisma.invoice.count({ where: { companyId, status: client_1.InvoiceStatus.AUTORIZADO } }),
            this.prisma.invoice.count({ where: { companyId, status: { in: [client_1.InvoiceStatus.PENDIENTE, client_1.InvoiceStatus.ENVIADO] } } }),
            this.prisma.invoice.count({ where: { companyId, status: client_1.InvoiceStatus.ERROR } }),
            this.prisma.invoice.findMany({
                where: { companyId },
                include: { order: { include: { customer: true } } },
                orderBy: { updatedAt: 'desc' },
                take: 6
            })
        ]);
        return {
            provider: 'CONTIFICO',
            mode: 'Simulacion',
            connected: true,
            lastSyncAt: new Date().toISOString(),
            totals: { total, authorized, pending, failed },
            lastInvoices
        };
    }
    buildAccessKey(orderNumber) {
        const base = `${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${orderNumber.replace(/\D/g, '')}`.padEnd(49, '0');
        return base.slice(0, 49);
    }
};
exports.InvoicesService = InvoicesService;
exports.InvoicesService = InvoicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_1.PrismaClient])
], InvoicesService);
//# sourceMappingURL=invoices.service.js.map