// mcp/mcp.module.ts
import { Module } from '@nestjs/common';
import { McpCatalogModule } from './mcp.catalog.ru/mcp.catalog.module.js';
import { McpClientModule } from './mcp.catalog.ru/mcp.client/mcp.client.module.js';

@Module({
  imports: [McpCatalogModule, McpClientModule],
  exports: [McpCatalogModule, McpClientModule],
})
export class McpCommonModule {}
