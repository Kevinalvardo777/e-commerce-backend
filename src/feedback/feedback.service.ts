import { Injectable } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class FeedbackService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string) {
    return this.prisma.feedback.findMany({ where: { companyId }, orderBy: { createdAt: 'desc' } })
  }

  async create(data: any) {
    return this.prisma.feedback.create({ data })
  }

  async update(id: string, data: any) {
    return this.prisma.feedback.update({ where: { id }, data })
  }
}
