// mcp/catalog.service.ts
import { Injectable, BadGatewayException } from '@nestjs/common';
import { McpCatalogService } from '../../mcp.catalog.service.js';

@Injectable()
export class SearchServersService {
  constructor(private readonly mcp: McpCatalogService) {}

  async searchServers(query: string, limit = 8, category?: string) {
    const result = await this.mcp.callTool('search_servers', {
      query,
      limit,
      ...(category ? { category } : {}),
    });

    if (result.isError) {
      throw new BadGatewayException(result.content);
    }

    // у инструмента есть outputSchema, поэтому ждём объект в structuredContent
    return result.structuredContent;
  }
}