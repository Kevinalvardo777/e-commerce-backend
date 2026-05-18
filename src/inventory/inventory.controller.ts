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

  @Post()
  create(@Body() body: any) {
    return this.inventoryService.create(body)
  }
}
