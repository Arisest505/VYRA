import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { AdminService } from "./admin.service";
import { RewardService } from "../rewards/rewards.service";
import { UpdateUserDto } from "./dto/update-user.dto";
import {
  CreateMessageDto,
  CreateSettingDto,
  UpdateMessageDto,
  UpdateSettingDto,
} from "./dto/admin.dto";

@Controller("admin")
@Roles("ADMIN", "SUPER_ADMIN")
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly rewards: RewardService,
  ) {}

  @Get("dashboard")
  dashboard() {
    return this.adminService.dashboard();
  }

  @Get("users")
  users() {
    return this.adminService.listUsers();
  }

  @Patch("users/:id")
  updateUser(@Param("id") id: string, @Body() body: UpdateUserDto) {
    return this.adminService.updateUser(id, body);
  }

  @Delete("users/:id")
  deleteUser(@Param("id") id: string) {
    return this.adminService.deleteUser(id);
  }

  @Get("orders")
  orders() {
    return this.adminService.listOrders();
  }

  @Get("logs")
  logs() {
    return this.adminService.listLogs();
  }

  @Get("database")
  database() {
    return this.adminService.databaseOverview();
  }

  @Get("stats")
  stats() {
    return this.adminService.stats();
  }

  @Get("messages")
  messages() {
    return this.adminService.listMessages();
  }

  @Post("messages")
  createMessage(@Body() dto: CreateMessageDto) {
    return this.adminService.createMessage(dto);
  }

  @Patch("messages/:id")
  updateMessage(@Param("id") id: string, @Body() dto: UpdateMessageDto) {
    return this.adminService.setMessageArchived(id, dto.archived ?? false);
  }

  @Delete("messages/:id")
  deleteMessage(@Param("id") id: string) {
    return this.adminService.deleteMessage(id);
  }

  @Get("settings")
  settings() {
    return this.adminService.listSettings();
  }

  @Post("settings")
  createSetting(@Body() dto: CreateSettingDto) {
    return this.adminService.createSetting(dto);
  }

  @Patch("settings/:id")
  updateSetting(@Param("id") id: string, @Body() dto: UpdateSettingDto) {
    return this.adminService.updateSetting(id, dto);
  }

  @Delete("settings/:id")
  deleteSetting(@Param("id") id: string) {
    return this.adminService.deleteSetting(id);
  }

  @Get("redemptions")
  redemptions() {
    return this.rewards.listRedemptions();
  }

  @Post("redemptions/:id/approve")
  approveRedemption(@Param("id") id: string) {
    return this.rewards.approveRedemption(id);
  }

  @Post("redemptions/:id/reject")
  rejectRedemption(@Param("id") id: string) {
    return this.rewards.rejectRedemption(id);
  }
}
