import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
} from '@nestjs/common';

import {
  Client,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';

interface McpConnection {
  client: Client;
  serverId: string;
}

@Injectable()
export class McpClientService implements OnModuleDestroy {
  private readonly logger = new Logger(McpClientService.name);

  private readonly connections = new Map<string, McpConnection>();

  // Подключение к MCP-серверу
  async connect(serverId: string, endpoint: string) {
    const existing = this.connections.get(serverId);

    if (existing) {
      return {
        connected: true,
        serverId,
        alreadyConnected: true,
      };
    }

    const url = new URL(endpoint);

    if (url.protocol !== 'https:') {
      throw new Error('Only HTTPS endpoints are allowed');
    }

    const client = new Client({
      name: 'dextra-ai-agent',
      version: '1.0.0',
    });

    const transport = new StreamableHTTPClientTransport(url);

    try {
      await client.connect(transport);

      this.connections.set(serverId, {
        client,
        serverId,
      });

      this.logger.log(`Connected to ${serverId}`);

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
  async getTools(serverId: string) {
    const connection = this.getConnection(serverId);

    const result = await connection.client.listTools();

    return result.tools;
  }

  // Вызвать инструмент
  async callTool(
    serverId: string,
    toolName: string,
    args: Record<string, unknown> = {},
  ) {
    const connection = this.getConnection(serverId);

    return connection.client.callTool({
      name: toolName,
      arguments: args,
    });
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
      throw new NotFoundException(`MCP server ${serverId} is not connected`);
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
          this.logger.log(`Disconnected from ${serverId}`);
        } catch (error) {
          this.logger.warn(
            `Failed to disconnect ${serverId}: ${String(error)}`,
          );
        }
      }),
    );
  }
}
