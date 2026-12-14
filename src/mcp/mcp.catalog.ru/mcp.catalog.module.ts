import { Module } from '@nestjs/common';
import { McpCatalogService } from './mcp.catalog.service.js';
import { McpCatalogController } from './mcp.catalog.controller.js';

@Module({
  providers: [McpCatalogService],
  controllers: [McpCatalogController],
  exports: [McpCatalogService],
})
export class McpCatalogModule {}
