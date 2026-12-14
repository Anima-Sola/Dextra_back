import {
  BadRequestException,
  Controller,
  Get,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { McpCatalogService } from './mcp.catalog.service.js';

@Controller('mcp-client')
export class McpCatalogController {
  constructor(
    private readonly mcpCatalog: McpCatalogService,
  ) {}

  @Get('tools')
  async getTools() {
    return this.mcpCatalog.listTools();
  }

  @Get('search')
  async searchServers(
    @Query('q') query: string,
    @Query('limit', new DefaultValuePipe(8), ParseIntPipe)
    limit: number,
    @Query('category') category?: string,
  ) {
    if (!query?.trim()) {
      throw new BadRequestException(
        'Search query is required',
      );
    }

    if (limit < 1 || limit > 50) {
      throw new BadRequestException(
        'Limit must be between 1 and 50',
      );
    }

    return this.mcpCatalog.searchServers(
      query.trim(),
      limit,
      category,
    );
  }

  @Get('server')
  async getServer(
    @Query('id') identifier: string,
  ) {
    if (!identifier?.trim()) {
      throw new BadRequestException(
        'Server identifier is required',
      );
    }

    return this.mcpCatalog.getServer(identifier.trim());
  }

  @Get('categories')
  async getCategories() {
    return this.mcpCatalog.listCategories();
  }

  @Get('atomno')
  async getAtomnoServers() {
    return this.mcpCatalog.listAtomnoServers();
  }
}