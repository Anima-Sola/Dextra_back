import {
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  DEEPSEEK_URL,
  DEEPSEEK_HEADER,
  DEEPSEEK_MODEL,
} from './data/deepseek.api.constants.js';
import {
  DeepSeekRequest,
  DeepSeekResponse,
} from './data/deepseek.interfaces.js';

@Injectable()
export class DeepSeekService {
  private readonly logger = new Logger(DeepSeekService.name);

  async evaluate(message: string): Promise<DeepSeekResponse> {
    const body: DeepSeekRequest = {
      model: DEEPSEEK_MODEL,
      messages: [
        {
          role: 'user',
          content: message,
        },
      ],
    };

    try {
      const response = await fetch(DEEPSEEK_URL, {
        method: 'POST',
        headers: DEEPSEEK_HEADER,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        const error = await response.text();

        this.logger.error(`DeepSeek API error ${response.status}: ${error}`);

        if (response.status === 429 || response.status === 529) {
          throw new ServiceUnavailableException(
            'DeepSeek service is temporarily unavailable',
          );
        }

        throw new InternalServerErrorException('DeepSeek request failed');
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
