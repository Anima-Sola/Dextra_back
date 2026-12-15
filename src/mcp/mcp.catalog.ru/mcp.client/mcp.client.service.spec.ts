import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { IMCPCatalogServer } from '../data/mcp.catalog.interfaces.js';
import { McpClientService } from './mcp.client.service.js';

const mocks = vi.hoisted(() => ({
  connect: vi.fn(),
  close: vi.fn(),
  listTools: vi.fn(),
  callTool: vi.fn(),
  transportConstructor: vi.fn(),
  httpTransportConstructor: vi.fn(),
  stderrOn: vi.fn(),
}));

vi.mock('@modelcontextprotocol/client', () => ({
  StreamableHTTPClientTransport: class {
    constructor(url: URL) {
      mocks.httpTransportConstructor(url);
    }
  },
  Client: class {
    connect = mocks.connect;
    close = mocks.close;
    listTools = mocks.listTools;
    callTool = mocks.callTool;
  },
}));

vi.mock('@modelcontextprotocol/client/stdio', () => ({
  StdioClientTransport: class {
    stderr = {
      on: mocks.stderrOn,
    };

    constructor(params: unknown) {
      mocks.transportConstructor(params);
    }
  },
}));

const createServer = (
  overrides: Partial<IMCPCatalogServer> = {},
): IMCPCatalogServer => ({
  name: 'cbr-rates',
  slug: 'cbr-rates',
  canonical_slug: 'atomno-mcp/mcp-cbr-rates',
  url: 'https://mcp-catalog.ru/servers/atomno-mcp/mcp-cbr-rates',
  registry_name: 'io.github.atomno-mcp/mcp-cbr-rates',
  author: 'atomno-mcp',
  summary: 'CBR rates',
  category: 'russia-finance',
  repo: 'https://github.com/atomno-mcp/mcp-cbr-rates',
  homepage: 'https://github.com/atomno-mcp/mcp-cbr-rates',
  package: 'atomno-mcp-cbr-rates',
  language: 'Python',
  license: 'MIT',
  stars: 0,
  clients: [],
  tools: [],
  atomno: true,
  score: 20,
  ...overrides,
});

describe('McpClientService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.connect.mockResolvedValue(undefined);
    mocks.close.mockResolvedValue(undefined);
  });

  it('starts a Python MCP package over stdio and lists its tools', async () => {
    const tools = [{ name: 'statistics', inputSchema: { type: 'object' } }];
    mocks.listTools.mockResolvedValue({ tools });

    const service = new McpClientService();

    await service.connect(createServer());
    const result = await service.getTools('cbr-rates');

    expect(mocks.transportConstructor).toHaveBeenCalledWith({
      command: 'uvx',
      args: [
        '--from',
        'atomno-mcp-cbr-rates',
        'atomno-mcp-cbr-rates',
      ],
      stderr: 'pipe',
    });
    expect(result).toEqual(tools);
  });

  it('connects to an HTTPS MCP endpoint', async () => {
    const service = new McpClientService();

    await service.connect(
      createServer({
        package: null,
        endpoint: 'https://mcp.example.com/',
      }),
    );

    expect(mocks.httpTransportConstructor).toHaveBeenCalledWith(
      new URL('https://mcp.example.com/'),
    );
  });

  it('calls an MCP tool with the provided arguments', async () => {
    mocks.callTool.mockResolvedValue({
      content: [{ type: 'text', text: 'result' }],
    });

    const service = new McpClientService();

    await service.connect(createServer());
    const result = await service.callTool('cbr-rates', 'get_rate', {
      char_code: 'USD',
    });

    expect(mocks.callTool).toHaveBeenCalledWith({
      name: 'get_rate',
      arguments: { char_code: 'USD' },
    });
    expect(result.content).toEqual([{ type: 'text', text: 'result' }]);
  });
});
