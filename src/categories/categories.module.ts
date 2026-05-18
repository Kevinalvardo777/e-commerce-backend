import { Module } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'
import { CategoriesController } from './categories.controller'
import { CategoriesService } from './categories.service'

@Module({
  controllers: [CategoriesController],
  providers: [CategoriesService, PrismaClient],
  exports: [CategoriesService]
})
export class CategoriesModule {}
