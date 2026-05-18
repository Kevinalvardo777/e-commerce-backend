import { Body, Controller, Get, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { AuditService } from './audit.service'

@ApiTags('audit')
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  findAll(@Query('companyId') companyId: string) {
    return this.auditService.findAll(companyId)
  }

  @Post()
  create(@Body() body: any) {
    return this.auditService.create(body)
  }
}
