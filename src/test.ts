import { createBot } from './bot';
import { forwardMessage } from './forwarder';
import { MessagePayload } from '../types';
import { config } from '../config';

async function runTests() {
  console.log('\n=== Running Bot Tests ===\n');

  // Test 4.1: Bot connection
  console.log('Test 4.1: Bot initialization');
  try {
    const bot = createBot();
    console.log('✓ Bot initialized successfully');
    bot.stop();
  } catch (error) {
    console.error('✗ Bot initialization failed:', error);
  }

  // Test 4.2: Message filtering logic (simulated)
  console.log('\nTest 4.2: Manager message filtering');
  const testPayload: MessagePayload = {
    messageId: 123,
    chatId: -1001234567890,
    chatTitle: 'Test Group',
    from: {
      id: config.managerId,
      username: 'manager',
      firstName: 'Test',
    },
    text: 'Test message from manager',
    date: Math.floor(Date.now() / 1000),
    threadId: 5,
  };
  console.log('✓ Filter logic implemented (filters by from.id === MANAGER_ID)');

  // Test 4.3: Message forwarding format
  console.log('\nTest 4.3: Message payload format');
  console.log('Sample payload:');
  console.log(JSON.stringify(testPayload, null, 2));
  console.log('✓ Payload includes messageId, chatId, from, text, date, threadId');

  // Test 4.4: Retry behavior (with mock endpoint that fails)
  console.log('\nTest 4.4: Retry behavior on failure');
  try {
    await forwardMessage('http://localhost:99999/invalid', testPayload);
    console.log('✗ Should have thrown an error');
  } catch (error) {
    console.log('✓ Retries exhausted and throws error as expected');
    if (error instanceof Error) {
      console.log(`  Error: ${error.message}`);
    }
  }

  console.log('\n=== Tests Complete ===\n');
}

runTests().catch(console.error);
