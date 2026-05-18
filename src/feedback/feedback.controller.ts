import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { FeedbackService } from './feedback.service'

@ApiTags('feedback')
@Controller('feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Get()
  findAll(@Query('companyId') companyId: string) {
    return this.feedbackService.findAll(companyId)
  }

  @Post()
  create(@Body() body: any) {
    return this.feedbackService.create(body)
  }

  @Patch(':id')
  update(@Body() body: any) {
    return this.feedbackService.update(body.id, body)
  }
}
