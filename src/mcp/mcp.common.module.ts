// mcp/mcp.module.ts
import { Module } from '@nestjs/common';
import { McpCatalogModule } from './mcp.catalog.ru/mcp.catalog.module.js';

@Module({
  imports: [McpCatalogModule],
  exports: [McpCatalogModule],
})
export class McpCommonModule {}
