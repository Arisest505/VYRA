import { Module } from "@nestjs/common";
import { PayPalService } from "./paypal.service";
import { OrdersService } from "./orders.service";
import { PaymentsController } from "./payments.controller";

@Module({
  controllers: [PaymentsController],
  providers: [OrdersService, PayPalService],
})
export class PaymentsModule {}
