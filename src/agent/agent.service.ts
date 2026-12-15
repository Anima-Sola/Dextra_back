import { Injectable } from '@nestjs/common';
import { JevService } from '../ai/jev/jev.service.js';
import { McpCatalogService } from '../mcp/mcp.catalog.ru/mcp.catalog.service.js';
import {
  IMCPCatalogServer,
  IStructuredSearchServerResult,
} from '../mcp/mcp.catalog.ru/data/mcp.catalog.interfaces.js';

@Injectable()
export class AgentService {
  constructor(
    private readonly jevService: JevService,
    private readonly mcpService: McpCatalogService,
  ) {}

  async findMCPCatalogServer(
    message: string,
  ): Promise<null | IStructuredSearchServerResult> {
    const searchResult = await this.mcpService.searchServers(message);

    return searchResult;
  }

  async selectMCPCatalogServer(
    message: string,
    foundServers: IMCPCatalogServer[],
  ): Promise<null | IMCPCatalogServer> {
    const selectedSlug = await this.jevService.selectMcpCatalogServerBySlug(
      message,
      foundServers,
    );

    return foundServers.find((server) => server.slug === selectedSlug) || null;
  }
}
