import { Injectable } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string) {
    return this.prisma.auditLog.findMany({ where: { companyId }, orderBy: { createdAt: 'desc' } })
  }

  async create(data: any) {
    return this.prisma.auditLog.create({ data })
  }
}
