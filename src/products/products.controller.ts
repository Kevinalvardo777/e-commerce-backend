import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ProductsService } from './products.service'

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '12'
  ) {
    return this.productsService.findAll(companyId, search, categoryId, Number(page), Number(pageSize))
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id)
  }

  @Post()
  create(@Body() body: any) {
    return this.productsService.create(body)
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.productsService.update(id, body)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id)
  }
}
