import { Module } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'
import { CustomersController } from './customers.controller'
import { CustomersService } from './customers.service'

@Module({
  controllers: [CustomersController],
  providers: [CustomersService, PrismaClient],
  exports: [CustomersService]
})
export class CustomersModule {}
