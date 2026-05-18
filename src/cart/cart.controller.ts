import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { CartService } from './cart.service'

@ApiTags('cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@Query('companyId') companyId: string, @Query('userId') userId: string) {
    return this.cartService.getCart(companyId, userId)
  }

  @Post(':cartId/items')
  addItem(@Param('cartId') cartId: string, @Body() body: any) {
    return this.cartService.addItem(cartId, body)
  }

  @Post(':cartId/checkout')
  checkout(@Param('cartId') cartId: string, @Body() body: { customerId: string; userId: string }) {
    return this.cartService.convertToOrder(cartId, body.customerId, body.userId)
  }

  @Delete(':cartId/items/:itemId')
  removeItem(@Param('cartId') cartId: string, @Param('itemId') itemId: string) {
    return this.cartService.removeItem(cartId, itemId)
  }
}
