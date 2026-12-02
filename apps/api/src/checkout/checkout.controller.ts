import { BadRequestException, Body, Controller, Headers, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { CheckOutDto } from './DTO/Checkout.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { response } from 'express';

@Controller('checkout')
export class CheckoutController {
    constructor(private readonly checkoutService: CheckoutService){}

    @UseGuards(AuthGuard)
    @Post()
    async createOrder(@Body() body:CheckOutDto, @Req() req:any, @Headers('Idempotency-Key') rawKey:string){

        const idempotencyKey = rawKey?.trim()

        if(!idempotencyKey){
            throw new BadRequestException('Idempotency-Key header is required')
        }

        const result = await this.checkoutService.checkOut(body, req.user.id, idempotencyKey);
        response.status(
            result.isDuplicate
            ? HttpStatus.OK
            : HttpStatus.CREATED,
        );

        return result.order;
    }
}
