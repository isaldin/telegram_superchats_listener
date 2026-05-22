import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { forwardMessage } from '../forwarder';
import { MessagePayload } from '../../types';

vi.mock('axios');

describe('forwardMessage', () => {
  const mockPayload: MessagePayload = {
    messageId: 123,
    chatId: -1001234567890,
    chatTitle: 'Test Group',
    from: {
      id: 987654321,
      username: 'manager',
      firstName: 'Test',
    },
    text: 'Test message',
    date: 1716384000,
    threadId: 5,
  };

  const endpointUrl = 'https://api.example.com/webhook';

  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should successfully forward message on first attempt', async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({ status: 200, data: {} });

    await forwardMessage(endpointUrl, mockPayload);

    expect(axios.post).toHaveBeenCalledWith(
      endpointUrl,
      mockPayload,
      expect.objectContaining({
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  it('should return successfully for 201 status', async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({ status: 201, data: {} });

    await forwardMessage(endpointUrl, mockPayload);

    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  it('should return successfully for 204 status', async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({ status: 204, data: {} });

    await forwardMessage(endpointUrl, mockPayload);

    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  it('should retry on 500 error and succeed', async () => {
    vi.mocked(axios.post)
      .mockRejectedValueOnce(createAxiosError(500, 'INTERNAL_SERVER_ERROR'))
      .mockResolvedValueOnce({ status: 200, data: {} });

    const promise = forwardMessage(endpointUrl, mockPayload);
    await vi.advanceTimersByTimeAsync(1100);
    await promise;

    expect(axios.post).toHaveBeenCalledTimes(2);
  });

  it('should retry on 502 error', async () => {
    vi.mocked(axios.post)
      .mockRejectedValueOnce(createAxiosError(502, 'BAD_GATEWAY'))
      .mockResolvedValueOnce({ status: 200, data: {} });

    const promise = forwardMessage(endpointUrl, mockPayload);
    await vi.advanceTimersByTimeAsync(1100);
    await promise;

    expect(axios.post).toHaveBeenCalledTimes(2);
  });

  it('should retry on 503 error', async () => {
    vi.mocked(axios.post)
      .mockRejectedValueOnce(createAxiosError(503, 'SERVICE_UNAVAILABLE'))
      .mockResolvedValueOnce({ status: 200, data: {} });

    const promise = forwardMessage(endpointUrl, mockPayload);
    await vi.advanceTimersByTimeAsync(1100);
    await promise;

    expect(axios.post).toHaveBeenCalledTimes(2);
  });

  it('should retry on connection timeout', async () => {
    vi.mocked(axios.post)
      .mockRejectedValueOnce(createAxiosError(undefined, 'ECONNABORTED'))
      .mockResolvedValueOnce({ status: 200, data: {} });

    const promise = forwardMessage(endpointUrl, mockPayload);
    await vi.advanceTimersByTimeAsync(1100);
    await promise;

    expect(axios.post).toHaveBeenCalledTimes(2);
  });

  it('should retry on connection refused', async () => {
    vi.mocked(axios.post)
      .mockRejectedValueOnce(createAxiosError(undefined, 'ECONNREFUSED'))
      .mockResolvedValueOnce({ status: 200, data: {} });

    const promise = forwardMessage(endpointUrl, mockPayload);
    await vi.advanceTimersByTimeAsync(1100);
    await promise;

    expect(axios.post).toHaveBeenCalledTimes(2);
  });

  it('should retry with exponential backoff', async () => {
    vi.mocked(axios.post)
      .mockRejectedValueOnce(createAxiosError(500))
      .mockRejectedValueOnce(createAxiosError(502))
      .mockResolvedValueOnce({ status: 200, data: {} });

    const promise = forwardMessage(endpointUrl, mockPayload);

    await vi.advanceTimersByTimeAsync(1100);
    await vi.advanceTimersByTimeAsync(2100);
    await promise;

    expect(axios.post).toHaveBeenCalledTimes(3);
  });

  it('should not retry on 4xx client errors', async () => {
    vi.mocked(axios.post).mockRejectedValueOnce(
      createAxiosError(400, 'BAD_REQUEST')
    );

    await expect(forwardMessage(endpointUrl, mockPayload)).rejects.toThrow(
      'Failed to forward message after 3 attempts'
    );

    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  it('should not retry on 404 error', async () => {
    vi.mocked(axios.post).mockRejectedValueOnce(
      createAxiosError(404, 'NOT_FOUND')
    );

    await expect(forwardMessage(endpointUrl, mockPayload)).rejects.toThrow();
    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  it('should throw after 3 failed retries', async () => {
    vi.mocked(axios.post).mockRejectedValue(
      createAxiosError(500, 'INTERNAL_SERVER_ERROR')
    );

    const promise = forwardMessage(endpointUrl, mockPayload).catch(err => err);

    await vi.advanceTimersByTimeAsync(1100);
    await vi.advanceTimersByTimeAsync(2100);
    await vi.advanceTimersByTimeAsync(4100);

    const error = await promise;
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain('Failed to forward message after 3 attempts');
    expect(axios.post).toHaveBeenCalledTimes(3);
  });

  it('should retry on network error without response', async () => {
    vi.mocked(axios.post)
      .mockRejectedValueOnce(createAxiosError(undefined))
      .mockResolvedValueOnce({ status: 200, data: {} });

    const promise = forwardMessage(endpointUrl, mockPayload);
    await vi.advanceTimersByTimeAsync(1100);
    await promise;

    expect(axios.post).toHaveBeenCalledTimes(2);
  });

  it('should include error message in final throw', async () => {
    vi.mocked(axios.post).mockRejectedValue(
      createAxiosError(undefined, 'ECONNREFUSED')
    );

    const promise = forwardMessage(endpointUrl, mockPayload).catch(err => err);
    await vi.advanceTimersByTimeAsync(1100);
    await vi.advanceTimersByTimeAsync(2100);
    await vi.advanceTimersByTimeAsync(4100);

    const error = await promise;
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain('ECONNREFUSED');
  });

});

function createAxiosError(status?: number, code?: string): any {
  const error = new Error(code || `HTTP ${status}`);
  (error as any).response = status ? { status } : undefined;
  (error as any).code = code;
  (error as any).isAxiosError = true;
  return error;
}
