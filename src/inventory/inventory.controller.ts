import { Body, Controller, Get, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { InventoryService } from './inventory.service'

@ApiTags('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  findAll(@Query('companyId') companyId: string, @Query('productId') productId?: string) {
    return this.inventoryService.findMovements(companyId, productId)
  }

  @Get('low-stock')
  lowStock(@Query('companyId') companyId: string) {
    return this.inventoryService.lowStock(companyId)
  }

  @Post('low-stock/email')
  simulateLowStockEmail(@Body('companyId') companyId: string) {
    return this.inventoryService.simulateLowStockEmail(companyId)
  }

  @Post()
  create(@Body() body: any) {
    return this.inventoryService.create(body)
  }
}
