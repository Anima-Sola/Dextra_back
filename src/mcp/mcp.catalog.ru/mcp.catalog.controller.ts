// mcp/mcp.controller.ts
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { McpCatalogService } from './mcp.catalog.service.js';

@Controller('mcp-client')
export class McpCatalogController {
  constructor(private readonly mcp: McpCatalogService) {}

  @Get('tools')
  tools() {
    return this.mcp.listTools();
  }

  @Post('tools/:name')
  call(@Param('name') name: string, @Body() args: Record<string, unknown>) {
    return this.mcp.callTool(name, args);
  }
}