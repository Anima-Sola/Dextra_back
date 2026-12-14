import { Injectable } from '@nestjs/common';
import { AgentService } from './agent.service.js';
import { IMCPCatalogServer } from '../mcp/mcp.catalog.ru/data/mcp.catalog.interfaces.js';

@Injectable()
export class AgentOrchestrator {
  constructor(private readonly agentService: AgentService) {}

  async handleMessage(message: string): Promise<IMCPCatalogServer | string> {
    const findMCPServerResult = await this.agentService.findMCPServer(message);

    if (!findMCPServerResult) return 'Подходящий MCP-сервер не найден.';

    const selectedServerResult = await this.agentService.selectMCPCatalogServer(
      message,
      findMCPServerResult.results,
    );

    if (!selectedServerResult) return 'Подходящий MCP-сервер не найден.';

    return selectedServerResult;
  }
}
