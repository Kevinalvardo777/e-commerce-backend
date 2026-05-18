import { Module } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'
import { AuditController } from './audit.controller'
import { AuditService } from './audit.service'

@Module({
  controllers: [AuditController],
  providers: [AuditService, PrismaClient],
  exports: [AuditService]
})
export class AuditModule {}
