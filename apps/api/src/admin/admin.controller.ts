import { Controller, Get } from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { AdminService } from "./admin.service";

@Controller("admin")
@Roles("ADMIN")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard")
  dashboard() {
    return this.adminService.dashboard();
  }

  @Get("users")
  users() {
    return this.adminService.listUsers();
  }

  @Get("orders")
  orders() {
    return this.adminService.listOrders();
  }
}
