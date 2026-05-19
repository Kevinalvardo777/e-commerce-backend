import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { InvoiceProvider } from '@prisma/client'
import { InvoicesService } from './invoices.service'

@ApiTags('invoices')
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  findAll(@Query('companyId') companyId: string) {
    return this.invoicesService.findAll(companyId)
  }

  @Get('health')
  health(@Query('companyId') companyId: string) {
    return this.invoicesService.integrationHealth(companyId)
  }

  @Get('order/:orderId')
  findByOrder(@Param('orderId') orderId: string) {
    return this.invoicesService.findByOrder(orderId)
  }

  @Post('order/:orderId/send')
  send(@Param('orderId') orderId: string, @Body('provider') provider?: InvoiceProvider) {
    return this.invoicesService.simulateSend(orderId, provider)
  }
}
