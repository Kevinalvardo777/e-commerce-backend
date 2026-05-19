import { Controller, Get, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ReportsService } from './reports.service'

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('sales-by-month')
  salesByMonth(@Query('companyId') companyId: string) {
    return this.reportsService.salesByMonth(companyId)
  }

  @Get('top-products')
  topProducts(@Query('companyId') companyId: string) {
    return this.reportsService.topProducts(companyId)
  }

  @Get('least-products')
  leastProducts(@Query('companyId') companyId: string) {
    return this.reportsService.leastProducts(companyId)
  }

  @Get('best-customers')
  bestCustomers(@Query('companyId') companyId: string) {
    return this.reportsService.bestCustomers(companyId)
  }

  @Get('commercial-summary')
  commercialSummary(@Query('companyId') companyId: string) {
    return this.reportsService.commercialSummary(companyId)
  }
}
