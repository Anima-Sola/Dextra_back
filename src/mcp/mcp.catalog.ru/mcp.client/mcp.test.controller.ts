import {
  Controller,
  Get,
} from '@nestjs/common';
import { McpClientService } from './mcp.client.service.js';

@Controller('mcp-test')
export class McpTestController {
  constructor(
    private readonly mcpClient: McpClientService,
  ) {}

  @Get('connect')
  async connect() {
    return this.mcpClient.connect(
      'xonta-docs',
      'https://mcp.xonta.ru/mcp',
    );
  }

  @Get('tools')
  async tools() {
    return this.mcpClient.getTools('xonta-docs');
  }
}