import { Module } from '@nestjs/common';
import { McpClientService } from '../mcp.client/mcp.client.service.js';
import { McpTestController } from '../mcp.client/mcp.test.controller.js';

@Module({
  providers: [McpClientService],
  controllers: [McpTestController],
  exports: [McpClientService],
})
export class McpClientModule {}