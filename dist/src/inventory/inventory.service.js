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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let InventoryService = class InventoryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findMovements(companyId, productId) {
        const where = { companyId };
        if (productId)
            where.productId = productId;
        return this.prisma.inventoryMovement.findMany({ where, orderBy: { createdAt: 'desc' } });
    }
    async lowStock(companyId) {
        const products = await this.prisma.product.findMany({
            where: { companyId, active: true },
            include: { category: true },
            orderBy: [{ stock: 'asc' }, { name: 'asc' }]
        });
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
        }));
    }
    async simulateLowStockEmail(companyId) {
        const items = await this.lowStock(companyId);
        return {
            success: true,
            to: 'compras@promerca.com',
            subject: `Alerta de stock bajo: ${items.length} productos`,
            sentAt: new Date().toISOString(),
            items
        };
    }
    async create(data) {
        return this.prisma.inventoryMovement.create({ data });
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_1.PrismaClient])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map