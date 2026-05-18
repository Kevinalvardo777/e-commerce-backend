import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll() {
    return this.prisma.company.findMany()
  }

  async findOne(id: string) {
    const company = await this.prisma.company.findUnique({ where: { id } })
    if (!company) throw new NotFoundException('Empresa no encontrada')
    return company
  }

  async update(id: string, data: any) {
    return this.prisma.company.update({ where: { id }, data })
  }
}
