import { Module } from '@nestjs/common';
import { McpClientService } from '../mcp.client/mcp.client.service.js';

@Module({
  providers: [McpClientService],
  exports: [McpClientService],
})
export class McpClientModule {}