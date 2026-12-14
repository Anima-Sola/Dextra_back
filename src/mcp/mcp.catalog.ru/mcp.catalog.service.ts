import {
  BadGatewayException,
  Injectable,
  Logger,
  OnModuleDestroy,
} from '@nestjs/common';
import {
  Client,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';
import { MCP_URL, MCP_HEADERS } from './data/mcp.catalog.api.constants.js';
import type { SearchServerResultType } from './data/mcp.catalog.interfaces.js';

@Injectable()
export class McpCatalogService implements OnModuleDestroy {
  private readonly logger = new Logger(McpCatalogService.name);

  private clientPromise?: Promise<Client>;

  private async getClient(): Promise<Client> {
    if (!this.clientPromise) {
      this.clientPromise = this.connect();
    }

    try {
      return await this.clientPromise;
    } catch (error) {
      this.clientPromise = undefined;
      throw error;
    }
  }

  private async connect(): Promise<Client> {
    const client = new Client({
      name: 'dextra-ai-agent',
      version: '1.0.0',
    });

    const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
      requestInit: {
        headers: MCP_HEADERS,
      },
    });

    try {
      await client.connect(transport);

      this.logger.log('mcp-catalog.ru подключен');

      return client;
    } catch (error) {
      await client.close().catch(() => undefined);
      this.logger.error('Не удалось подключиться к mcp-catalog.ru', error);
      throw error;
    }
  }

  async listTools() {
    const client = await this.getClient();
    const result = await client.listTools();
    return result.tools;
  }

  async searchServers(query: string, limit = 8, category?: string) {
    const client = await this.getClient();

    const result = (await client.callTool({
      name: 'search_servers',
      arguments: {
        query,
        limit,
        ...(category ? { category } : {}),
      },
    })) as SearchServerResultType;

    if (!result?.structuredContent?.found || result.isError)
      return null;

    return result.structuredContent;
  }

  async getServer(identifier: string) {
    const client = await this.getClient();

    return client.callTool({
      name: 'get_server',
      arguments: {
        identifier,
      },
    });
  }

  async listCategories() {
    const client = await this.getClient();

    return client.callTool({
      name: 'list_categories',
      arguments: {},
    });
  }

  async listAtomnoServers() {
    const client = await this.getClient();

    return client.callTool({
      name: 'list_atomno_servers',
      arguments: {},
    });
  }

  async onModuleDestroy() {
    if (!this.clientPromise) {
      return;
    }

    const client = await this.clientPromise.catch(() => undefined);

    if (!client) {
      return;
    }

    try {
      await client.close();
      this.logger.log('mcp-catalog.ru отключен');
    } catch (error) {
      this.logger.warn(
        `Не удалось закрыть соединение с mcp-catalog.ru: ${String(error)}`,
      );
    }
  }
}
