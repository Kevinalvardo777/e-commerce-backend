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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let ReportsService = class ReportsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    monthKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }
    async salesByMonth(companyId) {
        const orders = await this.prisma.order.findMany({
            where: { companyId },
            select: { currentDate: true, total: true }
        });
        const grouped = orders.reduce((acc, order) => {
            const key = this.monthKey(order.currentDate);
            acc[key] = (acc[key] ?? 0) + order.total;
            return acc;
        }, {});
        return Object.entries(grouped)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, total]) => ({ month, total: Math.round(total * 100) / 100 }));
    }
    async topProducts(companyId) {
        const rows = await this.prisma.orderItem.groupBy({
            by: ['productId'],
            where: { order: { companyId } },
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: 'desc' } },
            take: 10
        });
        return this.withProductNames(rows);
    }
    async leastProducts(companyId) {
        const rows = await this.prisma.orderItem.groupBy({
            by: ['productId'],
            where: { order: { companyId } },
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: 'asc' } },
            take: 10
        });
        return this.withProductNames(rows);
    }
    async withProductNames(rows) {
        const products = await this.prisma.product.findMany({
            where: { id: { in: rows.map((row) => row.productId) } },
            select: { id: true, code: true, name: true, stock: true, lowStockThreshold: true }
        });
        const productById = new Map(products.map((product) => [product.id, product]));
        return rows.map((row) => {
            const product = productById.get(row.productId);
            return {
                productId: row.productId,
                code: product?.code,
                name: product?.name ?? 'Producto eliminado',
                stock: product?.stock ?? 0,
                lowStockThreshold: product?.lowStockThreshold ?? 0,
                quantity: row._sum.quantity ?? 0
            };
        });
    }
    async bestCustomers(companyId) {
        const rows = await this.prisma.order.groupBy({
            by: ['customerId'],
            where: { companyId },
            _sum: { total: true },
            _count: { id: true },
            orderBy: { _sum: { total: 'desc' } },
            take: 10
        });
        const customers = await this.prisma.customer.findMany({
            where: { id: { in: rows.map((row) => row.customerId) } },
            select: { id: true, name: true, creditLimit: true, outstandingBalance: true }
        });
        const customerById = new Map(customers.map((customer) => [customer.id, customer]));
        return rows.map((row) => {
            const customer = customerById.get(row.customerId);
            return {
                customerId: row.customerId,
                name: customer?.name ?? 'Cliente eliminado',
                total: Math.round((row._sum.total ?? 0) * 100) / 100,
                orders: row._count.id,
                creditLimit: customer?.creditLimit ?? 0,
                outstandingBalance: customer?.outstandingBalance ?? 0
            };
        });
    }
    async commercialSummary(companyId) {
        const [orders, customersCount, productsCount, lowStock, topProducts, leastProducts, bestCustomers, salesByMonth] = await Promise.all([
            this.prisma.order.findMany({ where: { companyId }, select: { total: true, status: true } }),
            this.prisma.customer.count({ where: { companyId } }),
            this.prisma.product.count({ where: { companyId, active: true } }),
            this.prisma.product.findMany({
                where: { companyId, active: true },
                include: { category: true },
                orderBy: [{ stock: 'asc' }, { name: 'asc' }]
            }),
            this.topProducts(companyId),
            this.leastProducts(companyId),
            this.bestCustomers(companyId),
            this.salesByMonth(companyId)
        ]);
        const stockAlerts = lowStock
            .filter((product) => product.stock <= product.lowStockThreshold)
            .map((product) => ({
            id: product.id,
            code: product.code,
            name: product.name,
            category: product.category?.name,
            stock: product.stock,
            lowStockThreshold: product.lowStockThreshold
        }));
        return {
            kpis: {
                salesTotal: Math.round(orders.reduce((sum, order) => sum + order.total, 0) * 100) / 100,
                quotes: orders.length,
                activeCustomers: customersCount,
                activeProducts: productsCount,
                lowStock: stockAlerts.length,
                conversionRate: orders.length ? Math.round((orders.filter((order) => order.status !== 'COTIZACION_CREADA').length / orders.length) * 100) : 0
            },
            salesByMonth,
            topProducts,
            leastProducts,
            bestCustomers,
            stockAlerts
        };
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_1.PrismaClient])
], ReportsService);
//# sourceMappingURL=reports.service.js.map