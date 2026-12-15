import { Injectable } from '@nestjs/common';
import { AgentService } from './agent.service.js';
import { IMCPCatalogServer } from '../mcp/mcp.catalog.ru/data/mcp.catalog.interfaces.js';
import { McpClientService } from '../mcp/mcp.catalog.ru/mcp.client/mcp.client.service.js';

@Injectable()
export class AgentOrchestrator {
  constructor(
    private readonly agentService: AgentService,
    private readonly mcpClientService: McpClientService,
  ) {}

  async handleMessage(message: string): Promise<IMCPCatalogServer | string> {
    const findMCPServerResult = await this.agentService.findMCPCatalogServer(message);

    if (!findMCPServerResult) return 'Подходящий MCP-сервер не найден.';

    const selectedMCPServerResult = await this.agentService.selectMCPCatalogServer(
      message,
      findMCPServerResult.results,
    );

    if (!selectedMCPServerResult) return 'Подходящий MCP-сервер не найден.';

    const connectedMCPServer = await this.mcpClientService.connect(selectedMCPServerResult);
    const MCPTools = await this.mcpClientService.getTools(connectedMCPServer.serverId);

    return selectedMCPServerResult;
  }
}
