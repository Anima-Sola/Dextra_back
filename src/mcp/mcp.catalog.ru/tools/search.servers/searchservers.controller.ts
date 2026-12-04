// mcp/catalog.controller.ts
import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { SearchServersService } from './searchservers.service.js';

@Controller('catalog')
export class SearchServersController {
  constructor(private readonly catalog: SearchServersService) {}

  @Get('search')
  search(
    @Query('q') q: string,
    @Query('limit') limit?: string,
    @Query('category') category?: string,
  ) {
    if (!q) throw new BadRequestException('Параметр q обязателен');
    return this.catalog.searchServers(q, Number(limit) || 8, category);
  }
}