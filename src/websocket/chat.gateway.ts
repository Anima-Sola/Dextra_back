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

const messages: string[] = [];

@WebSocketGateway({ path: '/ws' })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jevService: JevService,
    private readonly deepseekService: DeepSeekService,
  ) {}

  @SubscribeMessage('message')
  async handleMessage(
    @MessageBody() data: MessageType & { text?: string },
    @ConnectedSocket() client: Socket,
  ): Promise<MessageType | { text: string }> {
    //console.log('Received message:', data);
    console.log('All messages:', messages);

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

    //const jevResponse = await this.jevService.evaluate(data.content);
    const deepResponse = await this.deepseekService.chat(messages);

    messages.push(deepResponse.choices[0].message.content || "Пусто");

    const response: MessageType = {
      chatId: data.chatId,
      messageId: uuidv4(),
      createdAt: new Date(),
      content: JSON.stringify(deepResponse.choices[0].message.content),
      userId: data.userId,
      type: 'income',
      status: 'delivered',
    };

    client.emit('message', response);
    return response;
  }
}
