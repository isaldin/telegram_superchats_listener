import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Config', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env = {};
  });

  it('should throw when BOT_TOKEN is missing', async () => {
    process.env.MANAGER_ID = '123';
    process.env.ENDPOINT_URL = 'https://test.com';

    await expect(import('../../config')).rejects.toThrow(
      'Missing required environment variable: BOT_TOKEN'
    );
  });

  it('should throw when MANAGER_ID is missing', async () => {
    process.env.BOT_TOKEN = 'test-token';
    process.env.ENDPOINT_URL = 'https://test.com';

    await expect(import('../../config')).rejects.toThrow(
      'Missing required environment variable: MANAGER_ID'
    );
  });

  it('should throw when ENDPOINT_URL is missing', async () => {
    process.env.BOT_TOKEN = 'test-token';
    process.env.MANAGER_ID = '123';

    await expect(import('../../config')).rejects.toThrow(
      'Missing required environment variable: ENDPOINT_URL'
    );
  });

  it('should throw when MANAGER_ID is not a number', async () => {
    process.env.BOT_TOKEN = 'test-token';
    process.env.MANAGER_ID = 'not-a-number';
    process.env.ENDPOINT_URL = 'https://test.com';

    await expect(import('../../config')).rejects.toThrow(
      'MANAGER_ID must be a valid number'
    );
  });

  it('should parse valid config correctly', async () => {
    process.env.BOT_TOKEN = 'test-bot-token';
    process.env.GROUP_ID = '-1001234567890';
    process.env.MANAGER_ID = '987654321';
    process.env.ENDPOINT_URL = 'https://webhook.example.com';
    process.env.NODE_ENV = 'production';

    const { config } = await import('../../config');

    expect(config.botToken).toBe('test-bot-token');
    expect(config.groupId).toBe('-1001234567890');
    expect(config.managerId).toBe(987654321);
    expect(config.endpointUrl).toBe('https://webhook.example.com');
    expect(config.nodeEnv).toBe('production');
  });

  it('should use default values for optional fields', async () => {
    process.env.BOT_TOKEN = 'test-token';
    process.env.MANAGER_ID = '123';
    process.env.ENDPOINT_URL = 'https://test.com';

    const { config } = await import('../../config');

    expect(config.groupId).toBe('');
    expect(config.nodeEnv).toBe('development');
  });

  it('should handle negative manager ID', async () => {
    process.env.BOT_TOKEN = 'test-token';
    process.env.MANAGER_ID = '-123';
    process.env.ENDPOINT_URL = 'https://test.com';

    const { config } = await import('../../config');

    expect(config.managerId).toBe(-123);
  });
});
