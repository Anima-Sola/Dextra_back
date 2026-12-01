import { DEEPSEEK_API_KEY } from '../../../keys/ai.keys.js';

const AI_BASE_URL = 'https://api.proxyapi.ru';

export const DEEPSEEK_URL = AI_BASE_URL + '/v1/chat/completions';

export const DEEPSEEK_HEADER = {
  Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
  'Content-Type': 'application/json',
};

export const DEEPSEEK_MODEL = 'deepseek/deepseek-v4.1-flash-1017';