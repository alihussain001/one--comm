import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { AuthGuard } from 'src/auth/auth.guard';

@Module({
  imports: [PrismaModule, SupabaseModule],
  providers: [OrderService, AuthGuard],
  controllers: [OrderController],
})
export class OrderModule {}