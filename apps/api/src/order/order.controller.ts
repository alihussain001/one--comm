import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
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

  // Returns a single order only if it belongs to the authenticated customer.
  @UseGuards(AuthGuard)
  @Get(':id')
  async getMyOrder(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.findMyOrderById(req.user.id, id);
  }

  // Cancels a PENDING order owned by the authenticated customer and restocks it.
  @UseGuards(AuthGuard)
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelMyOrder(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.cancelMyOrder(req.user.id, id);
  }

  @Post('checkout')
  async checkOut(@Body() body: CheckOutDto) {
    return {
      message: 'DTO validation successfull',
      data: body,
    };
  }
}