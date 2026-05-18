import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService, private readonly prisma: PrismaClient) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user) return null
    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) return null
    const { password: _, ...result } = user
    return result
  }

  async login(payload: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: payload.email } })
    if (!user) throw new UnauthorizedException('Credenciales inválidas')
    const isValid = await bcrypt.compare(payload.password, user.password)
    if (!isValid) throw new UnauthorizedException('Credenciales inválidas')

    const accessToken = this.jwtService.sign({ sub: user.id, role: user.role, companyId: user.companyId })
    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      { secret: process.env.JWT_REFRESH_SECRET || 'refreshsecretkey', expiresIn: '7d' }
    )

    await this.prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
    })

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        companyId: user.companyId
      }
    }
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } })
    if (existing) throw new UnauthorizedException('El email ya está registrado')
    const hashed = await bcrypt.hash(dto.password, 10)
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashed,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
        companyId: dto.companyId
      }
    })
    const { password, ...result } = user
    return result
  }

  async refreshToken(token: string) {
    const stored = await this.prisma.refreshToken.findUnique({ where: { token } })
    if (!stored || stored.expiresAt < new Date()) throw new UnauthorizedException('Refresh token inválido')
    const user = await this.prisma.user.findUnique({ where: { id: stored.userId } })
    if (!user) throw new UnauthorizedException('Usuario no encontrado')
    const accessToken = this.jwtService.sign({ sub: user.id, role: user.role, companyId: user.companyId })
    return { accessToken }
  }

  async logout(token: string) {
    await this.prisma.refreshToken.deleteMany({ where: { token } })
    return { success: true }
  }
}
