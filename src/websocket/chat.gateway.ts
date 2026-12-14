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
import { AgentOrchestrator } from '../agent/agent.orchestrator.js';

@WebSocketGateway({ path: '/ws' })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly agentOrchestrator: AgentOrchestrator) {}

  @SubscribeMessage('message')
  async handleMessage(
    @MessageBody() data: MessageType & { text?: string },
    @ConnectedSocket() client: Socket,
  ): Promise<MessageType | { text: string }> {
    const messageDeliveredResponse: MessageDeliveredStatusType = {
      messageId: data.messageId,
      chatId: data.chatId,
      status: 'delivered',
      deliveredAt: new Date(),
    };

    client.emit('message:delivered', messageDeliveredResponse);

    const result = await this.agentOrchestrator.handleMessage(data.content);
    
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
