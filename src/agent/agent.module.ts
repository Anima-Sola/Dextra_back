import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { McpCommonModule } from '../mcp/mcp.common.module.js';
import { ChatGateway } from '../websocket/chat.gateway.js';
import { AgentOrchestrator } from './agent.orchestrator.js';
import { AgentService } from './agent.service.js';

@Module({
  imports: [AiModule, McpCommonModule],
  providers: [AgentService, AgentOrchestrator, ChatGateway],
  exports: [AgentOrchestrator],
})
export class AgentModule {}
