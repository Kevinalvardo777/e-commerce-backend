"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const orders_service_1 = require("./orders.service");
describe('OrdersService', () => {
    it('lista pedidos paginados por empresa', async () => {
        const prisma = {
            order: {
                findMany: jest.fn().mockResolvedValue([]),
                count: jest.fn().mockResolvedValue(0)
            }
        };
        const service = new orders_service_1.OrdersService(prisma);
        await expect(service.findAll('PROMERCA', '', 1, 10)).resolves.toEqual({ items: [], total: 0 });
        expect(prisma.order.findMany).toHaveBeenCalledWith(expect.objectContaining({
            where: { companyId: 'PROMERCA' },
            skip: 0,
            take: 10
        }));
    });
});
//# sourceMappingURL=orders.service.spec.js.map