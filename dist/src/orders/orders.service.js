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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let OrdersService = class OrdersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    roundMoney(value) {
        return Math.round((value + Number.EPSILON) * 100) / 100;
    }
    async findAll(companyId, search, page = 1, pageSize = 12) {
        const where = { companyId };
        if (search) {
            where.OR = [
                { orderNumber: { contains: search, mode: 'insensitive' } },
                { notes: { contains: search, mode: 'insensitive' } },
                { customer: { name: { contains: search, mode: 'insensitive' } } }
            ];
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
        ]);
        return { items, total };
    }
    async findOne(id) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { customer: true, user: true, invoice: true, items: { include: { product: true } } }
        });
        if (!order)
            throw new common_1.NotFoundException('Pedido no encontrado');
        return order;
    }
    async create(data) {
        const { items = [], userId, companyId, customerId, orderDiscountPercent = 0, ...orderData } = data;
        if (!companyId)
            throw new common_1.BadRequestException('La empresa es requerida');
        if (!customerId)
            throw new common_1.BadRequestException('El cliente es requerido');
        if (!items.length)
            throw new common_1.BadRequestException('La orden debe tener al menos un producto');
        const [company, customer, products] = await Promise.all([
            this.prisma.company.findUnique({ where: { id: companyId } }),
            this.prisma.customer.findUnique({ where: { id: customerId } }),
            this.prisma.product.findMany({
                where: {
                    companyId,
                    id: { in: items.map((item) => item.productId) }
                }
            })
        ]);
        if (!company)
            throw new common_1.BadRequestException('Empresa no encontrada');
        if (!customer)
            throw new common_1.BadRequestException('Cliente no encontrado');
        const productById = new Map(products.map((product) => [product.id, product]));
        const calculatedItems = items.map((item) => {
            const product = productById.get(item.productId);
            if (!product)
                throw new common_1.BadRequestException(`Producto no encontrado: ${item.productId}`);
            const quantity = Number(item.quantity);
            if (!Number.isInteger(quantity) || quantity <= 0)
                throw new common_1.BadRequestException(`Cantidad inválida para ${product.name}`);
            if (quantity > product.stock)
                throw new common_1.BadRequestException(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}`);
            const priceType = item.priceType === client_1.PriceType.PVP2 ? client_1.PriceType.PVP2 : client_1.PriceType.PVP1;
            const unitPrice = priceType === client_1.PriceType.PVP2 ? product.price2 : product.price1;
            const discountPercent = Math.min(Math.max(Number(item.discountPercent ?? product.discount ?? 0), 0), 100);
            const subtotal = this.roundMoney(unitPrice * quantity);
            const discountAmount = this.roundMoney(subtotal * (discountPercent / 100));
            const total = this.roundMoney(subtotal - discountAmount);
            return {
                productId: product.id,
                quantity,
                priceType,
                unitPrice,
                discountPercent,
                discountAmount,
                subtotal,
                total
            };
        });
        const subtotal = this.roundMoney(calculatedItems.reduce((sum, item) => sum + item.subtotal, 0));
        const itemDiscountAmount = this.roundMoney(calculatedItems.reduce((sum, item) => sum + item.discountAmount, 0));
        const safeOrderDiscountPercent = Math.min(Math.max(Number(orderDiscountPercent ?? orderData.discountPercent ?? 0), 0), 100);
        const orderDiscountAmount = this.roundMoney((subtotal - itemDiscountAmount) * (safeOrderDiscountPercent / 100));
        const discountAmount = this.roundMoney(itemDiscountAmount + orderDiscountAmount);
        const taxableAmount = this.roundMoney(subtotal - discountAmount);
        const taxRate = Number(company.taxRate ?? 15);
        const taxAmount = this.roundMoney(taxableAmount * (taxRate / 100));
        const total = this.roundMoney(taxableAmount + taxAmount);
        const availableCredit = this.roundMoney(customer.creditLimit - customer.outstandingBalance);
        if (customer.creditLimit > 0 && total > availableCredit) {
            throw new common_1.BadRequestException(`La orden supera el crédito disponible del cliente. Disponible: $${availableCredit.toFixed(2)}`);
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
        });
    }
    async update(id, data) {
        return this.prisma.order.update({ where: { id }, data, include: { items: true } });
    }
    async remove(id) {
        await this.prisma.order.delete({ where: { id } });
        return { success: true };
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_1.PrismaClient])
], OrdersService);
//# sourceMappingURL=orders.service.js.map