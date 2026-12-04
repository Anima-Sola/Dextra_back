import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import type {
  MessageType,
  MessageDeliveredStatusType,
} from '../constants/types.js';
import { JevService } from '../ai/jev/jev.service.js';
import { DeepSeekService } from '../ai/DeepSeekV4.1Flash1017/deepseek.service.js';
import { McpCatalogService } from '../mcp/mcp.catalog.ru/mcp.catalog.service.js';
import {SearchServersService} from '../mcp/mcp.catalog.ru/tools/search.servers/searchservers.service.js';

const messages: string[] = [];

@WebSocketGateway({ path: '/ws' })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jevService: JevService,
    private readonly deepseekService: DeepSeekService,
    private readonly mcpService: McpCatalogService,
    private readonly searchServersService: SearchServersService,
  ) {}

  @SubscribeMessage('message')
  async handleMessage(
    @MessageBody() data: MessageType & { text?: string },
    @ConnectedSocket() client: Socket,
  ): Promise<MessageType | { text: string }> {
    //console.log('Received message:', data);
    console.log('All messages:', messages);
    /*void this.mcpService.listTools().then(
      (tools) => {
        console.log('Available tools:', JSON.stringify(tools));
      },
      (error) => {
        console.warn('Не удалось получить список MCP-инструментов:', error);
      },
    );*/

    if (typeof data.text === 'string') {
      return { text: data.text };
    }

    const messageDeliveredResponse: MessageDeliveredStatusType = {
      messageId: data.messageId,
      chatId: data.chatId,
      status: 'delivered',
      deliveredAt: new Date(),
    };

    client.emit('message:delivered', messageDeliveredResponse);

    messages.push(data.content);

    this.searchServersService.searchServers(data.content, 5).then(
      (result) => {
        console.log('Search servers result:', JSON.stringify(result));
      },
      (error) => {
        console.warn('Error searching servers:', error);
      },
    );

    //const jevResponse = await this.jevService.evaluate(data.content);
    //const deepResponse = await this.deepseekService.chat(messages);
    const result = /*deepResponse.choices[0].message.content ||*/ 'Пусто';

    messages.push(result);

    const response: MessageType = {
      chatId: data.chatId,
      messageId: uuidv4(),
      createdAt: new Date(),
      content: JSON.stringify(result),
      userId: data.userId,
      type: 'income',
      status: 'delivered',
    };

    client.emit('message', response);
    return response;
  }
}
