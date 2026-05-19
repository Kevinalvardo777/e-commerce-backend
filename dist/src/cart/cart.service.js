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
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let CartService = class CartService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getCart(companyId, userId) {
        const cart = await this.prisma.cart.findFirst({
            where: { companyId, userId },
            include: { items: { include: { product: true } } }
        });
        if (!cart) {
            return this.prisma.cart.create({ data: { companyId, userId } });
        }
        return cart;
    }
    async addItem(cartId, data) {
        const product = await this.prisma.product.findUnique({ where: { id: data.productId } });
        if (!product)
            throw new common_1.NotFoundException('Producto no encontrado');
        const priceType = data.priceType || client_1.PriceType.PVP1;
        const unitPrice = priceType === client_1.PriceType.PVP2 ? product.price2 : product.price1;
        const quantity = data.quantity || 1;
        const subtotal = unitPrice * quantity;
        const total = subtotal - (data.discountAmount || 0);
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
        });
    }
    async updateItem(cartId, itemId, data) {
        const item = await this.prisma.cartItem.findUnique({ where: { id: itemId } });
        if (!item || item.cartId !== cartId)
            throw new common_1.NotFoundException('Item de carrito no encontrado');
        const quantity = data.quantity ?? item.quantity;
        const unitPrice = data.unitPrice ?? item.unitPrice;
        const subtotal = unitPrice * quantity;
        const total = subtotal - (data.discountAmount ?? item.discountAmount);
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
        });
    }
    async removeItem(cartId, itemId) {
        const item = await this.prisma.cartItem.findUnique({ where: { id: itemId } });
        if (!item || item.cartId !== cartId)
            throw new common_1.NotFoundException('Item de carrito no encontrado');
        await this.prisma.cartItem.delete({ where: { id: itemId } });
        return { success: true };
    }
    async convertToOrder(cartId, customerId, userId) {
        const cart = await this.prisma.cart.findUnique({
            where: { id: cartId },
            include: { items: { include: { product: true } } }
        });
        if (!cart)
            throw new common_1.NotFoundException('Carrito no encontrado');
        const customer = await this.prisma.customer.findUnique({ where: { id: customerId } });
        if (!customer)
            throw new common_1.NotFoundException('Cliente no encontrado');
        const items = cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            priceType: item.priceType,
            unitPrice: item.unitPrice,
            discountPercent: item.discountPercent,
            discountAmount: item.discountAmount,
            subtotal: item.subtotal,
            total: item.total
        }));
        const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
        const discountAmount = items.reduce((sum, item) => sum + item.discountAmount, 0);
        const total = items.reduce((sum, item) => sum + item.total, 0);
        const order = await this.prisma.order.create({
            data: {
                orderNumber: `COTIZACION${Date.now()}`,
                companyId: cart.companyId,
                customerId: customer.id,
                userId,
                status: client_1.OrderStatus.COTIZACION_CREADA,
                terms: '30 días',
                subtotal,
                discountPercent: 0,
                discountAmount,
                total,
                notes: 'Pedido creado desde carrito',
                items: { create: items }
            },
            include: { items: true }
        });
        await this.prisma.cartItem.deleteMany({ where: { cartId } });
        return order;
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_1.PrismaClient])
], CartService);
//# sourceMappingURL=cart.service.js.map