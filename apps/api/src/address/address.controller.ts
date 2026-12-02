import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AddressService } from './address.service';
import { CreateAddressDto } from './DTO/create-address.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { UpdateAddressDto } from './DTO/update-address.dto';

@Controller('address')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @UseGuards(AuthGuard)
  @Post()
  createAddress(@Body() body: CreateAddressDto, @Req() req: any) {
    const authUserId: string = req.user.authUserId;

    return this.addressService.createAddress(body, authUserId);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  async getAddressById(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.addressService.getAddressById(id, req.user.authUserId);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  async updateAddress(
    @Body() body: UpdateAddressDto,
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    return this.addressService.updateAddress(body, req.user.authUserId, id);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  async deleteAddress(@Param('id', ParseIntPipe) id:number, @Req() req: any ){
    return this.addressService.deleteAddress( req.user.authUserId, id)
  }

}
