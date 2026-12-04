// mcp/mcp.module.ts
import { Module } from '@nestjs/common';
import { McpCatalogService } from './mcp.catalog.service.js';
import { McpCatalogController } from './mcp.catalog.controller.js';
import { SearchServersService } from './tools/search.servers/searchservers.service.js';
import { SearchServersController } from './tools/search.servers/searchservers.controller.js';

@Module({
  providers: [McpCatalogService, SearchServersService],
  controllers: [McpCatalogController, SearchServersController],
  exports: [McpCatalogService, SearchServersService],
})

export class McpCatalogModule {}
