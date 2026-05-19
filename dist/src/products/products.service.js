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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let ProductsService = class ProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(companyId, search, categoryId, page = 1, pageSize = 12) {
        const categoryName = categoryId === 'CONFECCION' ? 'CONFECCIÓN' : categoryId === 'PAPELERIA' ? 'PAPELERÍA' : categoryId;
        const where = { companyId, active: true };
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { code: { contains: search, mode: 'insensitive' } }
            ];
        }
        if (categoryName) {
            where.category = { name: categoryName };
        }
        const [items, total] = await Promise.all([
            this.prisma.product.findMany({
                where,
                include: { images: true, category: true, subcategory: true },
                orderBy: { updatedAt: 'desc' },
                skip: (page - 1) * pageSize,
                take: pageSize
            }),
            this.prisma.product.count({ where })
        ]);
        return { items, total };
    }
    async findOne(id) {
        const product = await this.prisma.product.findUnique({ where: { id }, include: { images: true, category: true, subcategory: true } });
        if (!product)
            throw new common_1.NotFoundException('Producto no encontrado');
        return product;
    }
    async create(data) {
        return this.prisma.product.create({ data });
    }
    async update(id, data) {
        return this.prisma.product.update({ where: { id }, data });
    }
    async remove(id) {
        await this.prisma.product.delete({ where: { id } });
        return { success: true };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_1.PrismaClient])
], ProductsService);
//# sourceMappingURL=products.service.js.map