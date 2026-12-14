import {
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { JEV_URL, JEV_MODEL, JEV_HEADER } from './data/jev.api.constants.js';
import { JevRequest, JevResponse } from './data/jev.interfaces.js';
import { IMCPCatalogServer } from '../../mcp/mcp.catalog.ru/data/mcp.catalog.interfaces.js';

@Injectable()
export class JevService {
  private readonly logger = new Logger(JevService.name);

  async selectMcpCatalogServerBySlug(
    message: string,
    servers: IMCPCatalogServer[],
  ): Promise<string | null> {
    const criteria = Object.fromEntries(
      servers.map((server) => [
        server.slug,
        [`Категория: ${server.category}. ${server.summary}`].join('\n'),
      ]),
    );
    criteria.none = 'Ни один из перечисленных серверов не подходит.';

    const response = await this.request({
      model: JEV_MODEL,
      state: message,
      questions: {
        mcp_server: {
          type: 'choice',
          instructions:
            'Выбери MCP-сервер, который лучше всего подходит для запроса пользователя. Если ни один не подходит, выбери none.',
          criteria,
        },
      },
    });

    const answer = response.answers?.mcp_server;
    if (answer?.type !== 'choice' || answer.choice === 'none') return null;

    return answer.choice;
  }

  private async request(body: JevRequest): Promise<JevResponse> {
    try {
      const response = await fetch(JEV_URL, {
        method: 'POST',
        headers: JEV_HEADER,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        const error = await response.text();

        this.logger.error(`Jev API error ${response.status}: ${error}`);

        if (response.status === 429 || response.status === 529) {
          throw new ServiceUnavailableException(
            'Jev service is temporarily unavailable',
          );
        }

        throw new InternalServerErrorException('Jev request failed');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      this.logger.error('Decision evaluation failed', error);

      if (
        error instanceof InternalServerErrorException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      throw new ServiceUnavailableException('Unable to evaluate user message');
    }
  }
}