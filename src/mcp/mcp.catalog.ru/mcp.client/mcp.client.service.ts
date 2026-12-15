import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
} from '@nestjs/common';

import {
  Client,
  StreamableHTTPClientTransport,
  type CallToolResult,
  type Tool,
} from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import type { IMCPCatalogServer } from '../data/mcp.catalog.interfaces.js';

interface McpConnection {
  client: Client;
  serverId: string;
}

@Injectable()
export class McpClientService implements OnModuleDestroy {
  private readonly logger = new Logger(McpClientService.name);

  private readonly connections = new Map<string, McpConnection>();

  // Подключение к MCP-серверу
  async connect(server: IMCPCatalogServer) {
    const serverId = server.slug;
    const existing = this.connections.get(serverId);

    if (existing) {
      return {
        connected: true,
        serverId,
        alreadyConnected: true,
      };
    }

    const client = new Client({
      name: 'dextra-ai-agent',
      version: '1.0.0',
    });

    const transport = this.createTransport(server);

    try {
      await client.connect(transport);

      this.connections.set(serverId, {
        client,
        serverId,
      });

      this.logger.log(`${serverId} подключен`);

      return {
        connected: true,
        serverId,
      };
    } catch (error) {
      await client.close().catch(() => undefined);
      throw error;
    }
  }

  // Получить список инструментов
  async getTools(serverId: string): Promise<Tool[]> {
    const connection = this.getConnection(serverId);

    const { tools } = await connection.client.listTools();

    return tools;
  }

  // Вызвать инструмент
  async callTool(
    serverId: string,
    toolName: string,
    args: Record<string, unknown> = {},
  ): Promise<CallToolResult> {
    const connection = this.getConnection(serverId);

    const result = await connection.client.callTool({
      name: toolName,
      arguments: args,
    });

    if (result.isError) {
      const message = result.content
        .filter((content) => content.type === 'text')
        .map((content) => content.text)
        .join('\n');

      throw new Error(
        `Сбой MCP инструмента ${toolName} ${message ? `: ${message}` : ''}`,
      );
    }

    return result;
  }

  // Отключиться от сервера
  async disconnect(serverId: string) {
    const connection = this.getConnection(serverId);

    await connection.client.close();

    this.connections.delete(serverId);

    return {
      disconnected: true,
      serverId,
    };
  }

  // Получить активное соединение
  private getConnection(serverId: string): McpConnection {
    const connection = this.connections.get(serverId);

    if (!connection) {
      throw new NotFoundException(`MCP сервер ${serverId} не подключен`);
    }

    return connection;
  }

  // Закрыть все соединения при остановке NestJS
  async onModuleDestroy() {
    const connections = [...this.connections.values()];

    this.connections.clear();

    await Promise.all(
      connections.map(async ({ client, serverId }) => {
        try {
          await client.close();
          this.logger.log(`Отключено от ${serverId}`);
        } catch (error) {
          this.logger.warn(
            `Ошибка отключения ${serverId}: ${String(error)}`,
          );
        }
      }),
    );
  }

  private isValidPackageName(packageName: string): boolean {
    return /^[a-z0-9][a-z0-9._-]*$/i.test(packageName);
  }

  private createTransport(
    server: IMCPCatalogServer,
  ): StdioClientTransport | StreamableHTTPClientTransport {
    if (server.package) {
      if (!this.isValidPackageName(server.package)) {
        throw new Error(`Неверное имя пакета сервера MCP: ${server.package}`);
      }

      const transport = new StdioClientTransport({
        command: 'uvx',
        args: ['--from', server.package, server.package],
        stderr: 'pipe',
      });

      transport.stderr?.on('data', (chunk: Buffer) => {
        const message = chunk.toString().trim();

        if (message) {
          this.logger.debug(`[${server.slug}] ${message}`);
        }
      });

      return transport;
    }

    if (!server.endpoint) {
      throw new Error(
        `Сервер MCP ${server.slug} не определяет ни пакет, ни эндпоитнт для подключения`,
      );
    }

    const url = new URL(server.endpoint);

    if (url.protocol !== 'https:') {
      throw new Error('Допускаются только эндпоинты MCP, использующие протокол HTTPS');
    }

    return new StreamableHTTPClientTransport(url);
  }
}
