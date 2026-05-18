import { Module } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'
import { FeedbackController } from './feedback.controller'
import { FeedbackService } from './feedback.service'

@Module({
  controllers: [FeedbackController],
  providers: [FeedbackService, PrismaClient],
  exports: [FeedbackService]
})
export class FeedbackModule {}
