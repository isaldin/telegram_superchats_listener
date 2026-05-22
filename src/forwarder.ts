import axios, { AxiosError } from 'axios';
import { MessagePayload } from '../types';

const MAX_RETRIES = 3;
const INITIAL_BACKOFF_MS = 1000;

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getAxiosError(error: unknown): AxiosError | null {
  if (error instanceof AxiosError || (error as any)?.isAxiosError === true) {
    return error as AxiosError;
  }
  return null;
}

function isRetryableError(error: unknown): boolean {
  const axiosError = getAxiosError(error);
  if (axiosError) {
    return !axiosError.response ||
           axiosError.response.status >= 500 ||
           ['ECONNABORTED', 'ETIMEDOUT', 'ECONNREFUSED'].includes(axiosError.code || '');
  }
  
  // Don't retry programmatic errors
  if (error instanceof TypeError || error instanceof RangeError || error instanceof SyntaxError) {
    return false;
  }
  
  return false;
}

export async function forwardMessage(
  endpointUrl: string,
  payload: MessagePayload
): Promise<void> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await axios.post(endpointUrl, payload, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status >= 200 && response.status < 300) {
        return;
      }

      throw new Error(`Endpoint returned status ${response.status}`);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      const shouldRetry = attempt < MAX_RETRIES - 1 && isRetryableError(error);

      if (!shouldRetry) {
        break;
      }

      const backoffMs = INITIAL_BACKOFF_MS * Math.pow(2, attempt);
      console.warn(`[Forwarder] Attempt ${attempt + 1} failed, retrying in ${backoffMs}ms...`);
      await sleep(backoffMs);
    }
  }

  throw new Error(
    `[Forwarder] Failed to forward message after ${MAX_RETRIES} attempts: ${lastError?.message}`
  );
}
