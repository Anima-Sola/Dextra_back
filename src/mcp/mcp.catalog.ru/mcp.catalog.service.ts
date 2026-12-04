import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import {
  Client,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';
import { MCP_URL } from './data/mcp.api.constants.js';
import { MCP_HEADERS } from './data/mcp.api.constants.js';

@Injectable()
export class McpCatalogService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(McpCatalogService.name);
  private connected = false;
  private readonly client = new Client({
    name: 'nest-client',
    version: '1.0.0',
  });

  async onModuleInit() {
    const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
      requestInit: {
        headers: MCP_HEADERS,
      },
    });

    await this.client.connect(transport);
    this.connected = true;
    this.logger.log('MCP подключён');
  }

  async onModuleDestroy() {
    if (!this.connected) {
      return;
    }

    this.connected = false;
    try {
      await this.client.close();
    } catch (error) {
      this.logger.warn(`MCP-соединение уже закрыто: ${String(error)}`);
    }
  }

  listTools() {
    return this.client.listTools();
  }

  callTool(name: string, args: Record<string, unknown>) {
    return this.client.callTool({ name, arguments: args });
  }
}
