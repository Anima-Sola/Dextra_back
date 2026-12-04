import { MCP_API_KEY } from '../../../keys/ai.keys.js';
export const MCP_URL = 'https://mcp-catalog.ru/mcp';

export const MCP_HEADERS: Record<string, string> = MCP_API_KEY
  ? { Authorization: `Bearer ${MCP_API_KEY}` }
  : {};
