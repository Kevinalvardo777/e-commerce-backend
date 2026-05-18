import { OrdersService } from './orders.service'

describe('OrdersService', () => {
  it('lista pedidos paginados por empresa', async () => {
    const prisma = {
      order: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0)
      }
    }
    const service = new OrdersService(prisma as any)

    await expect(service.findAll('PROMERCA', '', 1, 10)).resolves.toEqual({ items: [], total: 0 })
    expect(prisma.order.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { companyId: 'PROMERCA' },
      skip: 0,
      take: 10
    }))
  })
})
