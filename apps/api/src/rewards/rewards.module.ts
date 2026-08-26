import { Global, Module } from "@nestjs/common";
import { RewardService } from "./rewards.service";

@Global()
@Module({
  providers: [RewardService],
  exports: [RewardService],
})
export class RewardsModule {}
