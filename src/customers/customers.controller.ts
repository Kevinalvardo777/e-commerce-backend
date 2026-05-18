import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { CustomersService } from './customers.service'

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  findAll(@Query('companyId') companyId: string, @Query('search') search?: string, @Query('page') page = '1', @Query('pageSize') pageSize = '12') {
    return this.customersService.findAll(companyId, search, {}, Number(page), Number(pageSize))
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id)
  }

  @Post()
  create(@Body() body: any) {
    return this.customersService.create(body)
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.customersService.update(id, body)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.customersService.remove(id)
  }
}
