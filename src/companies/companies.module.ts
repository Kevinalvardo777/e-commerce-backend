import { Module } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'
import { CompaniesController } from './companies.controller'
import { CompaniesService } from './companies.service'

@Module({
  controllers: [CompaniesController],
  providers: [CompaniesService, PrismaClient],
  exports: [CompaniesService]
})
export class CompaniesModule {}
