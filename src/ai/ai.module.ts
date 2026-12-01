import { Module } from '@nestjs/common';
import { JevModule } from './jev/jev.module.js';
import { DeepSeekModule } from './DeepSeekV4.1Flash1017/deepseek.module.js';

@Module({
  imports: [JevModule, DeepSeekModule],
  exports: [JevModule, DeepSeekModule],
})
export class AiModule {}