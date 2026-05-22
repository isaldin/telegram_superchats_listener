import { Bot, Context } from 'grammy';
import { config } from '../config';

import { forwardMessage } from './forwarder';
import { MessagePayload } from '../types';

export function buildMessagePayload(
  message: any,
  chat: any
): MessagePayload | null {
  if (!message || !chat) {
    return null;
  }

  if (chat.type !== 'supergroup') {
    return null;
  }

  if (message.from?.id !== config.managerId) {
    return null;
  }

  return {
    messageId: message.message_id,
    chatId: chat.id,
    chatTitle: 'title' in chat ? chat.title : undefined,
    from: {
      id: message.from.id,
      username: message.from.username,
      firstName: message.from.first_name,
      lastName: message.from.last_name,
    },
    text: message.text,
    date: message.date,
    threadId: message.message_thread_id,
  };
}

export async function handleMessage(
  message: any,
  chat: any
): Promise<MessagePayload | null> {
  const payload = buildMessagePayload(message, chat);

  if (!payload) {
    return null;
  }

  try {
    await forwardMessage(config.endpointUrl, payload);
    console.log(`[Bot] Forwarded message ${message.message_id} from manager`);
    return payload;
  } catch (error) {
    console.error(`[Bot] Failed to forward message ${message.message_id}:`, error);
    return null;
  }
}

export function createBot(): Bot<Context> {
  const bot = new Bot(config.botToken);

  bot.on('message', async (ctx) => {
    await handleMessage(ctx.message, ctx.chat);
  });

  return bot;
}
