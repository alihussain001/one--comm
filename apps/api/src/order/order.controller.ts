import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CheckOutDto } from '../checkout/DTO/Checkout.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { OrderService } from './order.service';
import { GetOrdersQueryDto } from './DTO/get-orders-query.dto';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // Returns only the authenticated customer's orders, newest first.
  @UseGuards(AuthGuard)
  @Get()
  async getMyOrders(@Req() req: any, @Query() query: GetOrdersQueryDto) {
    return this.orderService.findMyOrders(
      req.user.id,
      query.page,
      query.limit,
    );
  }

  @Post('checkout')
  async checkOut(@Body() body: CheckOutDto) {
    return {
      message: 'DTO validation successfull',
      data: body,
    };
  }
}