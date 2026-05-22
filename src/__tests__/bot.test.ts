import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { buildMessagePayload, handleMessage } from '../bot';
import * as forwarderModule from '../forwarder';

vi.mock('../../config', () => ({
  config: {
    botToken: 'test-token',
    groupId: '-1001234567890',
    managerId: 987654321,
    endpointUrl: 'https://test-endpoint.com/webhook',
    nodeEnv: 'test',
  },
}));

describe('buildMessagePayload', () => {
  const managerMessage = {
    message_id: 123,
    from: {
      id: 987654321,
      username: 'manager',
      first_name: 'John',
      last_name: 'Doe',
    },
    text: 'Hello from manager',
    date: 1716384000,
    message_thread_id: 5,
  };

  const supergroupChat = {
    id: -1001234567890,
    type: 'supergroup',
    title: 'Test Supergroup',
  };

  it('should return payload for manager message in supergroup', () => {
    const payload = buildMessagePayload(managerMessage, supergroupChat);

    expect(payload).not.toBeNull();
    expect(payload).toEqual({
      messageId: 123,
      chatId: -1001234567890,
      chatTitle: 'Test Supergroup',
      from: {
        id: 987654321,
        username: 'manager',
        firstName: 'John',
        lastName: 'Doe',
      },
      text: 'Hello from manager',
      date: 1716384000,
      threadId: 5,
    });
  });

  it('should return null when message is null', () => {
    const payload = buildMessagePayload(null, supergroupChat);
    expect(payload).toBeNull();
  });

  it('should return null when chat is null', () => {
    const payload = buildMessagePayload(managerMessage, null);
    expect(payload).toBeNull();
  });

  it('should return null for non-supergroup chat', () => {
    const privateChat = { id: 123, type: 'private' };
    const payload = buildMessagePayload(managerMessage, privateChat);
    expect(payload).toBeNull();
  });

  it('should return null for group chat (not supergroup)', () => {
    const groupChat = { id: -123, type: 'group' };
    const payload = buildMessagePayload(managerMessage, groupChat);
    expect(payload).toBeNull();
  });

  it('should return null for channel chat', () => {
    const channelChat = { id: -100123, type: 'channel' };
    const payload = buildMessagePayload(managerMessage, channelChat);
    expect(payload).toBeNull();
  });

  it('should return null for non-manager user', () => {
    const otherUserMessage = {
      ...managerMessage,
      from: { id: 111111, username: 'otheruser' },
    };
    const payload = buildMessagePayload(otherUserMessage, supergroupChat);
    expect(payload).toBeNull();
  });

  it('should handle message without threadId', () => {
    const messageWithoutThread = { ...managerMessage };
    delete (messageWithoutThread as any).message_thread_id;

    const payload = buildMessagePayload(messageWithoutThread, supergroupChat);
    expect(payload).not.toBeNull();
    expect(payload?.threadId).toBeUndefined();
  });

  it('should handle message without text', () => {
    const messageWithoutText = { ...managerMessage };
    delete (messageWithoutText as any).text;

    const payload = buildMessagePayload(messageWithoutText, supergroupChat);
    expect(payload).not.toBeNull();
    expect(payload?.text).toBeUndefined();
  });

  it('should handle message without username', () => {
    const messageWithoutUsername = {
      ...managerMessage,
      from: { id: 987654321, first_name: 'John' },
    };

    const payload = buildMessagePayload(messageWithoutUsername, supergroupChat);
    expect(payload).not.toBeNull();
    expect(payload?.from.username).toBeUndefined();
  });

  it('should handle chat without title', () => {
    const chatWithoutTitle = { id: -1001234567890, type: 'supergroup' };
    const payload = buildMessagePayload(managerMessage, chatWithoutTitle);
    expect(payload).not.toBeNull();
    expect(payload?.chatTitle).toBeUndefined();
  });
});

describe('handleMessage', () => {
  const managerMessage = {
    message_id: 123,
    from: { id: 987654321, username: 'manager' },
    text: 'Test',
    date: 1716384000,
  };

  const supergroupChat = {
    id: -1001234567890,
    type: 'supergroup',
    title: 'Test',
  };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should forward manager message and return payload', async () => {
    const forwardSpy = vi
      .spyOn(forwarderModule, 'forwardMessage')
      .mockResolvedValue(undefined);

    const result = await handleMessage(managerMessage, supergroupChat);

    expect(result).not.toBeNull();
    expect(forwardSpy).toHaveBeenCalledWith(
      'https://test-endpoint.com/webhook',
      expect.objectContaining({
        messageId: 123,
        text: 'Test',
      })
    );
    expect(console.log).toHaveBeenCalledWith(
      '[Bot] Forwarded message 123 from manager'
    );
  });

  it('should return null for non-manager message without forwarding', async () => {
    const forwardSpy = vi
      .spyOn(forwarderModule, 'forwardMessage')
      .mockResolvedValue(undefined);

    const otherUserMessage = {
      ...managerMessage,
      from: { id: 111111, username: 'other' },
    };

    const result = await handleMessage(otherUserMessage, supergroupChat);

    expect(result).toBeNull();
    expect(forwardSpy).not.toHaveBeenCalled();
  });

  it('should handle forwarding error gracefully', async () => {
    vi.spyOn(forwarderModule, 'forwardMessage').mockRejectedValue(
      new Error('Network error')
    );

    const result = await handleMessage(managerMessage, supergroupChat);

    expect(result).toBeNull();
    expect(console.error).toHaveBeenCalledWith(
      '[Bot] Failed to forward message 123:',
      expect.any(Error)
    );
  });
});
