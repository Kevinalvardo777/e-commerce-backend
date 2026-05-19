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
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let CustomersService = class CustomersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(companyId, search, filters, page = 1, pageSize = 12) {
        const where = { companyId };
        if (search) {
            where.OR = [{ name: { contains: search, mode: 'insensitive' } }, { clientCode: { contains: search, mode: 'insensitive' } }];
        }
        if (filters?.province)
            where.province = filters.province;
        if (filters?.canton)
            where.canton = filters.canton;
        if (filters?.customerType)
            where.customerType = filters.customerType;
        const [items, total] = await Promise.all([
            this.prisma.customer.findMany({
                where,
                orderBy: { name: 'asc' },
                skip: (page - 1) * pageSize,
                take: pageSize
            }),
            this.prisma.customer.count({ where })
        ]);
        return { items, total };
    }
    async findOne(id) {
        const customer = await this.prisma.customer.findUnique({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Cliente no encontrado');
        return customer;
    }
    async create(data) {
        return this.prisma.customer.create({ data });
    }
    async update(id, data) {
        return this.prisma.customer.update({ where: { id }, data });
    }
    async remove(id) {
        await this.prisma.customer.delete({ where: { id } });
        return { success: true };
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_1.PrismaClient])
], CustomersService);
//# sourceMappingURL=customers.service.js.map