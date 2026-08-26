import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import type { AuthenticatedUser } from "../common/types";
import { ConfirmOrderDto } from "./dto/confirm-order.dto";
import { CreateOrderDto } from "./dto/create-order.dto";
import { OrdersService } from "./orders.service";

@Controller()
export class PaymentsController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post("orders")
  createOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: CreateOrderDto,
  ) {
    return this.ordersService.createOrder(user.id, body.packId);
  }

  @Get("orders/:id")
  getOrder(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.ordersService.getOrder(user.id, id);
  }

  @Post("orders/:id/confirm")
  confirmOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() body: ConfirmOrderDto,
  ) {
    return this.ordersService.confirmOrder(user.id, id, body.paymentId);
  }

  @Public()
  @Post("payments/webhook")
  webhook(@Body() body: unknown) {
    return this.ordersService.handleWebhook(body);
  }
}
