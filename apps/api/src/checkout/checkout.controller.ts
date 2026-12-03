import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { CheckoutService } from './checkout.service';
import { CheckOutDto } from './DTO/Checkout.dto';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @UseGuards(AuthGuard)
  @Post()
  async createOrder(
    @Body() body: CheckOutDto,
    @Req() req: any,
    @Headers('Idempotency-Key') rawKey: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const idempotencyKey = rawKey?.trim();

    if (!idempotencyKey) {
      throw new BadRequestException('Idempotency-Key header is required');
    }

    const { order, created } = await this.checkoutService.checkOut(
      body,
      req.user.id,
      idempotencyKey,
    );

    // 201 for a newly created order, 200 when replaying an idempotent request.
    res.status(created ? 201 : 200);
    return order;
  }
}
