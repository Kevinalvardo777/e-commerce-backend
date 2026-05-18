import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaClient, User, UserRole } from '@prisma/client'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(companyId: string) {
    return this.prisma.user.findMany({ where: { companyId } })
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException('Usuario no encontrado')
    return user
  }

  async updateRole(id: string, role: UserRole) {
    return this.prisma.user.update({ where: { id }, data: { role } })
  }

  async remove(id: string) {
    return this.prisma.user.delete({ where: { id } })
  }
}
