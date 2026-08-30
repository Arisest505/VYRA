import { Global, Module } from "@nestjs/common";
import { RewardService } from "./rewards.service";
import { RewardsController } from "./rewards.controller";

@Global()
@Module({
  controllers: [RewardsController],
  providers: [RewardService],
  exports: [RewardService],
})
export class RewardsModule {}
