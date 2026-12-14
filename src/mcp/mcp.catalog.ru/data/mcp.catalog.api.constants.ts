import { MCP_API_KEY } from '../../../keys/ai.keys.js';
export const MCP_URL = 'https://mcp-catalog.ru/mcp';

export const MCP_HEADERS: Record<string, string> =
  typeof MCP_API_KEY === 'string' && MCP_API_KEY.length > 0
    ? { Authorization: 'Bearer ' + MCP_API_KEY }
    : {};
