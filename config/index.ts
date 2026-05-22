import dotenv from 'dotenv';
import { BotConfig } from '../types';

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: BotConfig = {
  botToken: requireEnv('BOT_TOKEN'),
  groupId: process.env.GROUP_ID || '',
  managerId: parseInt(requireEnv('MANAGER_ID'), 10),
  endpointUrl: requireEnv('ENDPOINT_URL'),
  nodeEnv: process.env.NODE_ENV || 'development',
};

if (isNaN(config.managerId)) {
  throw new Error('MANAGER_ID must be a valid number');
}
