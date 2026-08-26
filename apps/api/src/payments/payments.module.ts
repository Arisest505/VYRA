import { Module } from "@nestjs/common";
import { MercadoPagoService } from "./mercadopago.service";
import { OrdersService } from "./orders.service";
import { PaymentsController } from "./payments.controller";

@Module({
  controllers: [PaymentsController],
  providers: [OrdersService, MercadoPagoService],
})
export class PaymentsModule {}
