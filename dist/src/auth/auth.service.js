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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
let AuthService = class AuthService {
    constructor(jwtService, prisma) {
        this.jwtService = jwtService;
        this.prisma = prisma;
    }
    async validateUser(email, password) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user)
            return null;
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid)
            return null;
        const { password: _, ...result } = user;
        return result;
    }
    async login(payload) {
        const user = await this.prisma.user.findUnique({ where: { email: payload.email } });
        if (!user)
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        const isValid = await bcrypt.compare(payload.password, user.password);
        if (!isValid)
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        const accessToken = this.jwtService.sign({ sub: user.id, role: user.role, companyId: user.companyId });
        const refreshToken = this.jwtService.sign({ sub: user.id }, { secret: process.env.JWT_REFRESH_SECRET || 'refreshsecretkey', expiresIn: '7d' });
        await this.prisma.refreshToken.create({
            data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
        });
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
        };
    }
    async register(dto) {
        const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (existing)
            throw new common_1.UnauthorizedException('El email ya está registrado');
        const hashed = await bcrypt.hash(dto.password, 10);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                password: hashed,
                firstName: dto.firstName,
                lastName: dto.lastName,
                role: dto.role,
                companyId: dto.companyId
            }
        });
        const { password, ...result } = user;
        return result;
    }
    async refreshToken(token) {
        const stored = await this.prisma.refreshToken.findUnique({ where: { token } });
        if (!stored || stored.expiresAt < new Date())
            throw new common_1.UnauthorizedException('Refresh token inválido');
        const user = await this.prisma.user.findUnique({ where: { id: stored.userId } });
        if (!user)
            throw new common_1.UnauthorizedException('Usuario no encontrado');
        const accessToken = this.jwtService.sign({ sub: user.id, role: user.role, companyId: user.companyId });
        return { accessToken };
    }
    async logout(token) {
        await this.prisma.refreshToken.deleteMany({ where: { token } });
        return { success: true };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService, client_1.PrismaClient])
], AuthService);
//# sourceMappingURL=auth.service.js.map